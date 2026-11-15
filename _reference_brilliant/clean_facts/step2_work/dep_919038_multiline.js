// Chunk: 0vv1eopc-_jyg.js
// Module IDs: 919038
const moduleFactory = e => {
  
    "use strict";
  
    let t = /^p(\d+)(?:-c(\d+))?$/;
  
    e.s(["formatLessonEditorSelection",
   0,
   function ({
     componentIndex: e,
     pageIndex: t 
  }) {
     let r = t + 1;
     return undefined !== e ? `p${r}-c${e}` : `p${r}`;
     
  },
   "parseLessonEditorSelection",
   0,
   function (e) {
     let r = e.match(t);
     if (!r)
            return null;
     let n = Number.parseInt(r[1],
     10);
     if (n < 1)
            return null;
     let a = n - 1;
     return undefined === r[2] ? {
       pageIndex: a 
    } : {
       componentIndex: Number.parseInt(r[2],
       10),
       pageIndex: a 
    };
     
  }]);
  

};

