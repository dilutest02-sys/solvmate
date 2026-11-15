// Chunk: 0vv1eopc-_jyg.js
// Module IDs: 571587
const moduleFactory = e => {
  
    "use strict";
  
    var t = e.i(112909),
   r = e.i(713055),
   n = e.i(681677),
   a = e.i(581068);
  
    let s = n.z.object({
     averageProblems: n.z.number().int().min(0),
     endDate: n.z.string().nullable(),
     metric: n.z.enum(["pace",
     "ranking"]),
     percentile: n.z.number().min(0).max(100),
     startDate: n.z.string().nullable(),
     subject: n.z.string().nullable(),
     yourProblems: n.z.number().int().min(0) 
  });
  
    function o(e) {
     let t = s.safeParse(e);
     return t.success ? t.data : null;
     
  }
    function i(e) {
     return null === e || "" === e ? NaN : Number(e);
     
  }
    e.s(["defaultProgressPercentileDemoConfig",
   0,
   function () {
     let e = new Date;
     return {
       averageProblems: 80,
       endDate: (0,
       t.format)(e,
       "yyyy-MM-dd"),
       metric: "pace",
       percentile: 87,
       startDate: (0,
       t.format)((0,
       r.subDays)(e,
       14),
       "yyyy-MM-dd"),
       subject: "Arithmetic Thinking",
       yourProblems: 156 
    };
     
  },
   "parseProgressPercentileDemoConfig",
   0,
   o,
   "parseProgressPercentileDemoConfigFromQuery",
   0,
   function (e) {
     let t = t => (0,
     a.normalizeParam)(e[t]);
     return null === t("pp_metric") ? null : o({
       averageProblems: i(t("pp_average_problems")),
       endDate: t("pp_end_date"),
       metric: t("pp_metric"),
       percentile: i(t("pp_percentile")),
       startDate: t("pp_start_date"),
       subject: t("pp_subject"),
       yourProblems: i(t("pp_your_problems")) 
    });
     
  },
   "progressPercentileDemoConfigToParams",
   0,
   function (e) {
     return {
       pp_average_problems: e.averageProblems,
       pp_end_date: e.endDate ?? undefined,
       pp_metric: e.metric,
       pp_percentile: e.percentile,
       pp_start_date: e.startDate ?? undefined,
       pp_subject: e.subject ?? undefined,
       pp_your_problems: e.yourProblems 
    };
     
  }]);
  

};

