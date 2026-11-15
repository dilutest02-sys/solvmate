// Chunk: 0tg_o27bbilax.js
// Module IDs: 266983
const moduleFactory = e => {
    "use strict";
    var t = e.i(425594), r = e.i(675651), n = e.i(485210);
    let u = () => !!r.default.dependencies.indexedDB;
    function o({ allowWeb: e = false } = {}) { return u() && ((0, n.nativeBridgeIsPresent)() || e); }
    let i = new r.default("brilliant");
    i.version(4).stores({ lessonUserState: "id, timestamp", userState: null });
    i.version(5).stores({ lessonUserState: "id, timestamp", userState: null }).upgrade(e => e.table("lessonUserState").toCollection().modify(e => { e.lessonState = { type: "normal" }; }));
    i.version(6).stores({ lessonResetFlags: "id, timestamp", lessonUserState: "id, timestamp", userState: null });
    let a = ({ courseSlug: e, lessonSlug: t, versionName: r }) => e ? JSON.stringify([e, t, r]) : `${t}-${r}`, s = e => { let t = a(e); return e.courseSlug ? [t, a({ lessonSlug: e.lessonSlug, versionName: e.versionName })] : [t]; }, c = async (e, r, n, u, s, c = {}) => { if (!o(c))
        return false; try {
        await i.lessonUserState.upsert(a({ courseSlug: c.courseSlug, lessonSlug: e, versionName: r }), { contentHashes: u, lessonState: s, timestamp: Date.now(), userState: n });
        return true;
    }
    catch (e) {
        t.captureException(e);
        return false;
    } }, f = async (e, r, n, u = {}) => { if (!o(u))
        return false; try {
        await i.lessonUserState.update(a({ courseSlug: u.courseSlug, lessonSlug: e, versionName: r }), { timestamp: Date.now(), tutorState: n });
        return true;
    }
    catch (e) {
        t.captureException(e);
        return false;
    } }, l = async (e, r, n, u = {}) => { if (!o(u))
        return false; try {
        await i.lessonUserState.update(a({ courseSlug: u.courseSlug, lessonSlug: e, versionName: r }), { getHelpCount: n, timestamp: Date.now() });
        return true;
    }
    catch (e) {
        t.captureException(e);
        return false;
    } }, E = async () => { if (u()) {
        await i.transaction("rw", i.lessonUserState, i.lessonResetFlags, async () => { await i.lessonUserState.clear(); await i.lessonResetFlags.clear(); });
    } }, _ = async (e, r, n = {}) => { if (o(n))
        try {
            await i.lessonUserState.bulkDelete(s({ courseSlug: n.courseSlug, lessonSlug: e, versionName: r }));
        }
        catch (e) {
            t.captureException(e);
        } }, d = async (e, r, n = {}) => { if (!o(n))
        return null; try {
        let t = s({ courseSlug: n.courseSlug, lessonSlug: e, versionName: r }), u = await i.lessonUserState.bulkGet(t), o = Date.now() - 108e5, a = t.filter((e, t) => (u[t]?.timestamp ?? 1 / 0) < o);
        if (a.length > 0) {
            await i.lessonUserState.bulkDelete(a);
        }
        let c = u.find(e => e && e.timestamp >= o);
        if (c && n.courseSlug && c.id === t[1]) {
            let e = { ...c, id: t[0] };
            await i.lessonUserState.put(e);
            return e;
        }
        return c;
    }
    catch (e) {
        t.captureException(e);
    } }, p = async (e, r, n = {}) => { if (u())
        try {
            let t = a({ courseSlug: n.courseSlug, lessonSlug: e, versionName: r });
            await i.lessonResetFlags.put({ id: t, timestamp: Date.now() });
        }
        catch (u) {
            t.captureException(u, { extra: { courseSlug: n.courseSlug, lessonSlug: e, operation: "markLessonReset", versionName: r } });
        } }, S = async (e, r, n = {}) => { if (!u())
        return false; try {
        let t = s({ courseSlug: n.courseSlug, lessonSlug: e, versionName: r }), u = await i.lessonResetFlags.bulkGet(t), o = Date.now() - 108e5, a = t.filter((e, t) => (u[t]?.timestamp ?? 1 / 0) < o);
        a.length > 0 && await i.lessonResetFlags.bulkDelete(a);
        return u.some(e => e && e.timestamp >= o);
    }
    catch (e) {
        t.captureException(e);
        return false;
    } }, R = async (e, r, n = {}) => { if (u())
        try {
            await i.lessonResetFlags.bulkDelete(s({ courseSlug: n.courseSlug, lessonSlug: e, versionName: r }));
        }
        catch (e) {
            t.captureException(e);
        } };
    e.s(["clearForAccountChange", 0, E, "clearLessonResetFlag", 0, R, "get", 0, d, "markLessonReset", 0, p, "remove", 0, _, "saveGetHelpCount", 0, l, "saveLessonState", 0, c, "saveTutorState", 0, f, "wasLessonRecentlyReset", 0, S]);
};
