import '../load-env';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type {
  CourseAccentColor,
  CourseLessonKind,
  CreateOwnerCourseInput,
  OwnerCourseDetail,
  OwnerQuestionInput,
} from '../../lib/courses/contracts';
import {
  validateCreateCourseInput,
  validateHtmlContent,
  validateHttpsUrl,
  validateUpsertLessonInput,
  validateUpsertModuleInput,
} from '../../lib/courses/validation';

interface PackLesson {
  title: string;
  summary?: string | null;
  lessonKind?: CourseLessonKind;
  estimatedMinutes?: number;
  sortOrder?: number;
  htmlFile?: string | null;
  videoUrl?: string | null;
  infographicUrl?: string | null;
  htmlAssetUrl?: string | null;
  markdownNotes?: string | null;
  requiresQuizPass?: boolean;
  conceptTags?: string[];
  questions?: OwnerQuestionInput[];
}

interface PackModule {
  title: string;
  description?: string | null;
  sortOrder?: number;
  lessons: PackLesson[];
}

interface CoursePack {
  course: {
    id: string;
    title: string;
    subtitle?: string | null;
    description?: string | null;
    accentColor?: CourseAccentColor;
    sortOrder?: number;
  };
  modules: PackModule[];
}

interface ParsedArgs {
  packPath: string;
  origin: string;
  publish: boolean;
  dryRun: boolean;
}

function parseArgs(argv: string[]): ParsedArgs {
  const values = new Map<string, string>();
  let publish = false;
  let dryRun = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--publish') {
      publish = true;
      continue;
    }
    if (arg === '--dry-run') {
      dryRun = true;
      continue;
    }
    if (arg.startsWith('--')) {
      if (arg === '--key' || arg === '--api-key' || arg === '--token' || arg === '--secret') {
        throw new Error('Do not pass the agent key as a CLI flag. Set SOLVMATE_AGENT_KEY in env instead.');
      }
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error(`Missing value for flag ${arg}.`);
      }
      values.set(arg, next);
      i += 1;
    } else {
      throw new Error(`Unexpected positional argument: ${arg}`);
    }
  }

  const rawOrigin = values.get('--origin') ?? process.env.SOLVMATE_API_ORIGIN ?? '';
  if (!rawOrigin) {
    throw new Error('Provide --origin https://... or set SOLVMATE_API_ORIGIN.');
  }
  const parsedOrigin = validateHttpsUrl(rawOrigin, 'Origin URL');
  if (!parsedOrigin.ok || !parsedOrigin.value) {
    throw new Error(parsedOrigin.ok ? 'Origin URL is required.' : parsedOrigin.message);
  }

  return {
    packPath: values.get('--pack') ?? 'content/brain-mastery/course-pack.json',
    origin: parsedOrigin.value.replace(/\/+$/, ''),
    publish,
    dryRun,
  };
}

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

async function apiJson<T>(
  url: string,
  agentKey: string,
  init: { method: 'GET' | 'POST' | 'PATCH'; body?: unknown }
): Promise<T> {
  const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim() ?? '';
  const response = await fetch(url, {
    method: init.method,
    headers: {
      authorization: `Bearer ${agentKey}`,
      ...(bypassSecret ? { 'x-vercel-protection-bypass': bypassSecret } : {}),
      ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}),
    },
    ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
  });
  const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  if (!response.ok) {
    const errObj =
      payload && typeof payload.error === 'object' ? (payload.error as Record<string, unknown>) : null;
    const message = typeof errObj?.message === 'string' ? errObj.message : `HTTP ${response.status}`;
    throw new HttpError(response.status, `Request failed (${response.status}): ${message}`);
  }
  return payload as T;
}

interface PreparedLesson {
  moduleTitle: string;
  title: string;
  summary: string | null;
  lessonKind: CourseLessonKind;
  estimatedMinutes: number;
  sortOrder: number;
  htmlContent: string | null;
  htmlBytes: number;
  videoUrl: string | null;
  infographicUrl: string | null;
  htmlAssetUrl: string | null;
  markdownNotes: string | null;
  requiresQuizPass: boolean;
  conceptTags?: string[];
  questions: OwnerQuestionInput[];
}

async function loadAndValidatePack(packPath: string): Promise<{
  course: CreateOwnerCourseInput;
  modules: { title: string; description: string | null; sortOrder: number; lessons: PreparedLesson[] }[];
  totalHtmlBytes: number;
  totalQuestions: number;
}> {
  const absPackPath = resolve(packPath);
  const packDir = dirname(absPackPath);
  const raw = JSON.parse(await readFile(absPackPath, 'utf8')) as CoursePack;

  const courseResult = validateCreateCourseInput(raw.course);
  if (!courseResult.ok) throw new Error(`Invalid course metadata: ${courseResult.message}`);
  if (!courseResult.value.id) throw new Error('course.id is required in course-pack.json.');
  if (!Array.isArray(raw.modules) || raw.modules.length === 0) {
    throw new Error('Course pack must contain at least one module.');
  }

  let totalHtmlBytes = 0;
  let totalQuestions = 0;
  const modules: {
    title: string;
    description: string | null;
    sortOrder: number;
    lessons: PreparedLesson[];
  }[] = [];

  for (let mIdx = 0; mIdx < raw.modules.length; mIdx += 1) {
    const mod = raw.modules[mIdx];
    const modResult = validateUpsertModuleInput({
      title: mod.title,
      description: mod.description ?? null,
      sortOrder: mod.sortOrder ?? mIdx,
    });
    if (!modResult.ok) throw new Error(`Module ${mIdx + 1}: ${modResult.message}`);
    if (!Array.isArray(mod.lessons) || mod.lessons.length === 0) {
      throw new Error(`Module "${modResult.value.title}" must contain at least one lesson.`);
    }

    const lessons: PreparedLesson[] = [];
    for (let lIdx = 0; lIdx < mod.lessons.length; lIdx += 1) {
      const lesson = mod.lessons[lIdx];
      let htmlContent: string | null = null;
      let htmlBytes = 0;
      if (lesson.htmlFile) {
        const rawHtml = await readFile(resolve(packDir, lesson.htmlFile), 'utf8');
        const htmlResult = validateHtmlContent(rawHtml);
        if (!htmlResult.ok) {
          throw new Error(`Lesson "${lesson.title}" HTML (${lesson.htmlFile}): ${htmlResult.message}`);
        }
        htmlContent = htmlResult.value ?? null;
        htmlBytes = htmlContent ? Buffer.byteLength(htmlContent, 'utf8') : 0;
      }

      const lessonResult = validateUpsertLessonInput({
        moduleId: 'placeholder_module_id',
        title: lesson.title,
        summary: lesson.summary ?? null,
        lessonKind: lesson.lessonKind ?? 'mixed',
        estimatedMinutes: lesson.estimatedMinutes ?? 5,
        sortOrder: lesson.sortOrder ?? lIdx,
        htmlContent,
        videoUrl: lesson.videoUrl ?? null,
        infographicUrl: lesson.infographicUrl ?? null,
        htmlAssetUrl: lesson.htmlAssetUrl ?? null,
        markdownNotes: lesson.markdownNotes ?? null,
        requiresQuizPass: lesson.requiresQuizPass ?? false,
        ...(lesson.conceptTags !== undefined ? { conceptTags: lesson.conceptTags } : {}),
        questions: lesson.questions ?? [],
      });
      if (!lessonResult.ok) {
        throw new Error(`Lesson "${lesson.title}": ${lessonResult.message}`);
      }

      totalHtmlBytes += htmlBytes;
      totalQuestions += lessonResult.value.questions?.length ?? 0;

      lessons.push({
        moduleTitle: modResult.value.title,
        title: lessonResult.value.title,
        summary: lessonResult.value.summary ?? null,
        lessonKind: lessonResult.value.lessonKind ?? 'mixed',
        estimatedMinutes: lessonResult.value.estimatedMinutes ?? 5,
        sortOrder: lessonResult.value.sortOrder ?? lIdx,
        htmlContent: lessonResult.value.htmlContent ?? null,
        htmlBytes,
        videoUrl: lessonResult.value.videoUrl ?? null,
        infographicUrl: lessonResult.value.infographicUrl ?? null,
        htmlAssetUrl: lessonResult.value.htmlAssetUrl ?? null,
        markdownNotes: lessonResult.value.markdownNotes ?? null,
        requiresQuizPass: lessonResult.value.requiresQuizPass ?? false,
        ...(lessonResult.value.conceptTags !== undefined
          ? { conceptTags: lessonResult.value.conceptTags }
          : {}),
        questions: lessonResult.value.questions ?? [],
      });
    }

    modules.push({
      title: modResult.value.title,
      description: modResult.value.description ?? null,
      sortOrder: modResult.value.sortOrder ?? mIdx,
      lessons,
    });
  }

  return { course: courseResult.value, modules, totalHtmlBytes, totalQuestions };
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const pack = await loadAndValidatePack(args.packPath);
  const courseId = pack.course.id!;
  const lessonCount = pack.modules.reduce((acc, mod) => acc + mod.lessons.length, 0);

  if (args.dryRun) {
    const plannedCalls: string[] = [
      `GET ${args.origin}/api/agent/courses/${courseId} (create via POST /api/agent/courses if 404, else PATCH)`,
    ];
    for (const mod of pack.modules) {
      plannedCalls.push(
        `POST ${args.origin}/api/agent/courses/${courseId}/modules (upsert "${mod.title}")`
      );
      for (const lesson of mod.lessons) {
        plannedCalls.push(
          `POST ${args.origin}/api/agent/courses/${courseId}/lessons (upsert "${lesson.title}", ${lesson.htmlBytes} B HTML, ${lesson.questions.length} MCQs)`
        );
      }
    }
    if (args.publish) {
      plannedCalls.push(`PATCH ${args.origin}/api/agent/courses/${courseId} { published: true }`);
    }

    console.log(
      JSON.stringify(
        {
          mode: 'dry-run',
          valid: true,
          origin: args.origin,
          courseId,
          moduleCount: pack.modules.length,
          lessonCount,
          totalHtmlBytes: pack.totalHtmlBytes,
          questionCount: pack.totalQuestions,
          publish: args.publish,
          plannedCalls,
        },
        null,
        2
      )
    );
    return;
  }

  const agentKey = process.env.SOLVMATE_AGENT_KEY?.trim() ?? '';
  if (!agentKey.startsWith('sk_solv_')) {
    throw new Error('Set a valid SOLVMATE_AGENT_KEY (starting with sk_solv_) in env or .env.local.');
  }

  let detail: OwnerCourseDetail | null = null;
  try {
    detail = await apiJson<OwnerCourseDetail>(
      `${args.origin}/api/agent/courses/${encodeURIComponent(courseId)}`,
      agentKey,
      { method: 'GET' }
    );
  } catch (caught) {
    if (caught instanceof HttpError && caught.status === 404) {
      detail = null;
    } else {
      throw caught;
    }
  }

  if (!detail) {
    await apiJson(`${args.origin}/api/agent/courses`, agentKey, {
      method: 'POST',
      body: {
        id: courseId,
        title: pack.course.title,
        subtitle: pack.course.subtitle ?? null,
        description: pack.course.description ?? null,
        accentColor: pack.course.accentColor ?? 'primary',
        sortOrder: pack.course.sortOrder ?? 0,
      },
    });
    detail = await apiJson<OwnerCourseDetail>(
      `${args.origin}/api/agent/courses/${encodeURIComponent(courseId)}`,
      agentKey,
      { method: 'GET' }
    );
  } else {
    await apiJson(
      `${args.origin}/api/agent/courses/${encodeURIComponent(courseId)}`,
      agentKey,
      {
        method: 'PATCH',
        body: {
          title: pack.course.title,
          subtitle: pack.course.subtitle ?? null,
          description: pack.course.description ?? null,
          accentColor: pack.course.accentColor ?? 'primary',
          sortOrder: pack.course.sortOrder ?? 0,
        },
      }
    );
  }

  for (const mod of pack.modules) {
    const existingMod = detail.modules.find(
      (item) => item.title.toLowerCase() === mod.title.toLowerCase()
    );
    const savedMod = await apiJson<{ module: { id: string } }>(
      `${args.origin}/api/agent/courses/${encodeURIComponent(courseId)}/modules`,
      agentKey,
      {
        method: 'POST',
        body: {
          ...(existingMod ? { id: existingMod.id } : {}),
          title: mod.title,
          description: mod.description,
          sortOrder: mod.sortOrder,
        },
      }
    );
    const moduleId = savedMod.module.id;
    const existingLessons = existingMod?.lessons ?? [];

    for (const lesson of mod.lessons) {
      const existingLesson = existingLessons.find(
        (item) => item.title.toLowerCase() === lesson.title.toLowerCase()
      );
      await apiJson(
        `${args.origin}/api/agent/courses/${encodeURIComponent(courseId)}/lessons`,
        agentKey,
        {
          method: 'POST',
          body: {
            ...(existingLesson ? { id: existingLesson.id } : {}),
            moduleId,
            title: lesson.title,
            summary: lesson.summary,
            lessonKind: lesson.lessonKind,
            estimatedMinutes: lesson.estimatedMinutes,
            sortOrder: lesson.sortOrder,
            htmlContent: lesson.htmlContent,
            videoUrl: lesson.videoUrl,
            infographicUrl: lesson.infographicUrl,
            htmlAssetUrl: lesson.htmlAssetUrl,
            markdownNotes: lesson.markdownNotes,
            requiresQuizPass: lesson.requiresQuizPass,
            ...(lesson.conceptTags !== undefined ? { conceptTags: lesson.conceptTags } : {}),
            published: args.publish,
            questions: lesson.questions,
          },
        }
      );
    }
  }

  if (args.publish) {
    await apiJson(
      `${args.origin}/api/agent/courses/${encodeURIComponent(courseId)}`,
      agentKey,
      { method: 'PATCH', body: { published: true } }
    );
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        courseId,
        moduleCount: pack.modules.length,
        lessonCount,
        totalHtmlBytes: pack.totalHtmlBytes,
        questionCount: pack.totalQuestions,
        published: args.publish,
      },
      null,
      2
    )
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
