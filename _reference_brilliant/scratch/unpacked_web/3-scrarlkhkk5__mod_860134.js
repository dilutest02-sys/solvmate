// Chunk: 3-scrarlkhkk5.js
// Module IDs: 860134
const moduleFactory = e => {
    "use strict";
    var t = e.i(437256), r = e.i(531384);
    e.i(471001);
    e.i(893033);
    e.i(955992);
    let s = {}, i = t.gql `
    query GetLearnerAssignments($courseSlug: String) {
  learnerAssignments(courseSlug: $courseSlug) {
    id
    target
    coveredLessonCount
    title
    breadcrumb
    url
    nextLessonUrl
    courseSlug
    courseImageUrl
    levelSlug
    lessonSlug
    dueDate
    isRequired
    requiresFreshCompletion
    completionPercentage
    studentNote
    assignedAt
    started
    completed
    status
  }
}
    `;
    e.s(["useGetLearnerAssignmentsQuery", 0, function (e) { let t = { ...s, ...e }; return r.useQuery(i, t); }]);
};
