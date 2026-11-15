// Chunk: 0vv1eopc-_jyg.js
// Module IDs: 524779, 480246, 441065
const moduleFactory = e => {
    "use strict";
    var t;
    var r = e.i(526719);
    var n = e.i(681677);
    e.i(333818);
    var a = e.i(332025);
    var s = e.i(755226);
    let o = n.z.object({ authoredName: n.z.string(), behavior: n.z.string(), forceLightMode: n.z.boolean().optional(), poster: n.z.string().optional(), type: n.z.literal("video"), url: n.z.string() }).transform(e => ({ ...e, __typename: e.type }));
    let i = n.z.object({ authoredName: n.z.string(), forceLightMode: n.z.boolean().optional(), interactiveLabel: n.z.string(), type: n.z.literal("explorableInteractive") }).transform(e => ({ ...e, __typename: e.type }));
    let l = n.z.object({ text: n.z.string(), type: n.z.literal("text") }).transform(e => ({ ...e, __typename: e.type }));
    let c = n.z.object({ contents: n.z.union([n.z.string(), n.z.array(n.z.discriminatedUnion("type", [l, i]))]), icon: n.z.object({ alt: n.z.string(), url: n.z.string() }).optional(), type: n.z.literal("conceptBox") }).transform(e => ({ ...e, __typename: e.type }));
    let u = n.z.object({ alt: n.z.string(), authoredName: n.z.string(), caption: n.z.string().optional(), forceLightMode: n.z.boolean().optional(), type: n.z.literal("image"), url: n.z.string(), width: n.z.union([n.z.number(), n.z.literal("auto")]) }).transform(e => ({ ...e, __typename: e.type }));
    let p = n.z.object({ border: n.z.boolean(), rows: n.z.array(n.z.array(n.z.string())), type: n.z.literal("table") }).transform(e => ({ ...e, __typename: e.type }));
    let d = n.z.object({ choices: n.z.array(n.z.object({ label: n.z.string(), response: n.z.string().nullable() })), selectedChoice: n.z.number().optional(), type: n.z.literal("choice") }).transform(e => ({ ...e, __typename: e.type }));
    let m = n.z.discriminatedUnion("type", [l, i, u, o, p]);
    let g = n.z.object({ steps: n.z.array(n.z.array(n.z.discriminatedUnion("type", [l, i, u, o, p]))), type: n.z.literal("steppableNonInteractiveExplanation") }).transform(e => ({ ...e, __typename: e.type }));
    let h = n.z.object({ authoredName: n.z.string(), interactiveLabel: n.z.string(), type: n.z.literal("steppableInteractiveExplanation") }).transform(e => ({ ...e, __typename: e.type }));
    let b = n.z.object({ authoredName: n.z.string(), difficulty: a.difficultySchema, explanation: n.z.discriminatedUnion("type", [g, h]), forceLightMode: n.z.boolean().optional(), interactiveLabel: n.z.string(), questionText: n.z.array(m), type: n.z.literal("problem") }).transform(e => ({ ...e, __typename: e.type }));
    let y = n.z.object({ type: n.z.literal("continue") }).transform(e => ({ ...e, __typename: e.type }));
    function _(e) {
        switch (e.__typename) {
            case "explorableInteractive":
            case "problem":
            case "steppableInteractiveExplanation":
            case "image":
            case "video": return e.authoredName;
            case "LessonInteractive":
            case "LessonExplanationAsset": return e.asset.name;
            case "LessonProblem": return e.solvable.name;
            case "LessonImage":
            case "LessonVideo": return e.url;
            default: return (0, s.unreachableFallback)({ destination: "axiom", message: "unable to find asset id", unreachableValue: e }), "";
        }
    }
    function f(e) { return _(e); }
    function U(e) {
        switch (e.__typename) {
            case "LessonProblem": return [e.solvable.name];
            case "LessonInteractive": return [e.asset.name];
            case "LessonConceptBox": return e.contents.filter(e => "LessonInteractive" === e.__typename).map(e => e.asset.name);
            default: return [];
        }
    }
    n.z.object({ blockId: n.z.string(), stepId: n.z.string(), type: n.z.literal("setAnalyticsIds") }).transform(e => ({ ...e, __typename: e.type }));
    n.z.discriminatedUnion("type", [c, i, u, p, l, o]);
    n.z.discriminatedUnion("type", [b, d, y]);
    e.s(["getAssetId", 0, _, "getComponentInteractiveIds", 0, U, "getInteractiveId", 0, function (e) { return _(e); }, "getProblemId", 0, f, "getProblemName", 0, function (e) {
            switch (e.__typename) {
                case "LessonProblem": return e.name;
                case "problem": return null;
                default: return (0, s.unreachableFallback)({ destination: "axiom", message: "invalid problem component type", unreachableValue: e }), null;
            }
        }], 480246);
    e.s([], 441065);
    e.i(305826);
    var v = e.i(430815);
    var P = e.i(581068);
    var L = ((t = {}).ContentRouter = "content_router", t.Deeplink = "deeplink", t.IcpNode = "icp_node", t.LearnCheckReward = "learn_check_reward", t.LihpRecommendation = "lihp_recommendation", t.LoggedOutLesson = "logged_out_lesson", t.NuxRecs = "nux_recs", t.OnDemandPractice = "on_demand_practice", t.ReviewMistakesTutor = "review_mistakes_tutor", t.Rux = "rux", t.TutorDemo = "tutor_demo", t.Unknown = "unknown", t);
    e.s(["LearningExperience", () => L, "createInteractivePageIndexMap", 0, function (e) {
            let t = {};
            e.pages.forEach((e, r) => {
                e.components.forEach(e => {
                    U(e).forEach(e => { t[e] = r; });
                    if ("LessonProblem" === e.__typename && "LessonExplanationAsset" === e.explanation.__typename) {
                        (t[e.explanation.asset.name] = r);
                    }
                });
            });
            return t;
        }, "createInteractiveTestId", 0, e => `interactive-${e.replace(/V\d+(?:[p.]\d+)*(?=_)/g, "")}`, "createProblemPositionMap", 0, function ({ lessonContent: e, logger: t }) {
            let n = {};
            let a = 1;
            e.pages.forEach((e, s) => {
                if ("check" === (0, r.getPageType)(e)) {
                    let r = e.components.find(e => "LessonProblem" === e.__typename);
                    r ? (n[f(r)] = { pageIndex: s, problemIndex: a }, a += 1) : t.warn("problem position map was unable to find the associated problem for a check page", { problemIndex: a });
                }
            });
            return n;
        }, "createProblemTestId", 0, e => `problem-${e.replace(/V\d+(?:[p.]\d+)*(?=_)/g, "")}`, "parseLearningExperience", 0, function (e) { let t = ((0, P.normalizeParam)(e?.from) ?? "unknown").toUpperCase(); return Object.values(v.LearningExperience).some(e => e === t) ? t : v.LearningExperience.Unknown; }, "toKey", 0, function (e, t) {
            switch (e.__typename) {
                case "text":
                case "LessonText": return `${e.__typename}-${e.text}`;
                case "explorableInteractive":
                case "LessonInteractive":
                case "image":
                case "LessonImage":
                case "video":
                case "LessonVideo":
                case "problem":
                case "LessonProblem": return `${e.__typename}-${_(e)}`;
                case "conceptBox":
                case "LessonConceptBox": return `${e.__typename}-${e.icon ? "icon" : "no-icon"}-${t}`;
                case "table":
                case "LessonTable": return `${e.__typename}-${e.border ? "border" : "no-border"}-${t}`;
                case "choice":
                case "LessonChoice": return `${e.__typename}-${e.selectedChoice}-${t}`;
                case "continue": return `continue-${t}`;
                default: return (0, s.unreachableFallback)({ destination: "axiom", unreachableValue: e }), `unknown-${t}`;
            }
        }], 524779);
};
