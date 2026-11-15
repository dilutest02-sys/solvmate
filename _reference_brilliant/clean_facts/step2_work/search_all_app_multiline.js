// ==========================================
// mod_005.js (10312 bytes)
// ==========================================
// Webpack Module Index: 5
const webpackModule_5 = function (e, t, n) {
  
    "use strict";
  
    n.r(t);
  
    n.d(t,
   "__extends",
   (function () {
     return o;
     
  }));
  
    n.d(t,
   "__assign",
   (function () {
     return i;
     
  }));
  
    n.d(t,
   "__rest",
   (function () {
     return c;
     
  }));
  
    n.d(t,
   "__decorate",
   (function () {
     return a;
     
  }));
  
    n.d(t,
   "__param",
   (function () {
     return s;
     
  }));
  
    n.d(t,
   "__metadata",
   (function () {
     return u;
     
  }));
  
    n.d(t,
   "__awaiter",
   (function () {
     return l;
     
  }));
  
    n.d(t,
   "__generator",
   (function () {
     return f;
     
  }));
  
    n.d(t,
   "__exportStar",
   (function () {
     return d;
     
  }));
  
    n.d(t,
   "__values",
   (function () {
     return p;
     
  }));
  
    n.d(t,
   "__read",
   (function () {
     return h;
     
  }));
  
    n.d(t,
   "__spread",
   (function () {
     return b;
     
  }));
  
    n.d(t,
   "__spreadArrays",
   (function () {
     return v;
     
  }));
  
    n.d(t,
   "__await",
   (function () {
     return y;
     
  }));
  
    n.d(t,
   "__asyncGenerator",
   (function () {
     return m;
     
  }));
  
    n.d(t,
   "__asyncDelegator",
   (function () {
     return g;
     
  }));
  
    n.d(t,
   "__asyncValues",
   (function () {
     return _;
     
  }));
  
    n.d(t,
   "__makeTemplateObject",
   (function () {
     return j;
     
  }));
  
    n.d(t,
   "__importStar",
   (function () {
     return O;
     
  }));
  
    n.d(t,
   "__importDefault",
   (function () {
     return w;
     
  }));
  
    n.d(t,
   "__classPrivateFieldGet",
   (function () {
     return x;
     
  }));
  
    n.d(t,
   "__classPrivateFieldSet",
   (function () {
     return S;
     
  }));
  
    /*! *****************************************************************************
    Copyright (c) Microsoft Corporation. All rights reserved.
    Licensed under the Apache License,
   Version 2.0 (the "License");
   you may not use
    this file except in compliance with the License. You may obtain a copy of the
    License at http://www.apache.org/licenses/LICENSE-2.0
    
    THIS CODE IS PROVIDED ON AN *AS IS* BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY
    KIND,
   EITHER EXPRESS OR IMPLIED,
   INCLUDING WITHOUT LIMITATION ANY IMPLIED
    WARRANTIES OR CONDITIONS OF TITLE,
   FITNESS FOR A PARTICULAR PURPOSE,
  
    MERCHANTABLITY OR NON-INFRINGEMENT.
    
    See the Apache Version 2.0 License for specific language governing permissions
    and limitations under the License.
    ***************************************************************************** */
    var r = function (e,
   t) {
     return (r = Object.setPrototypeOf || {
       __proto__: [] 
    } instanceof Array && function (e,
     t) {
       e.__proto__ = t;
       
    } || function (e,
     t) {
       for (var n in t)
        t.hasOwnProperty(n) && (e[n] = t[n]);
       
    })(e,
     t);
     
  };
  
    function o(e,
   t) {
     function n() {
       this.constructor = e;
       
    } r(e,
     t);
     e.prototype = null === t ? Object.create(t) : (n.prototype = t.prototype,
     new n);
     
  }
    var i = function () {
     return (i = Object.assign || function (e) {
       for (var t,
       n = 1,
       r = arguments.length;
       n < r;
       n++)
        for (var o in t = arguments[n])
            Object.prototype.hasOwnProperty.call(t,
       o) && (e[o] = t[o]);
       return e;
       
    }).apply(this,
     arguments);
     
  };
  
    function c(e,
   t) {
     var n = {
      
    };
     for (var r in e)
        Object.prototype.hasOwnProperty.call(e,
     r) && t.indexOf(r) < 0 && (n[r] = e[r]);
     if (null != e && "function" == typeof Object.getOwnPropertySymbols) {
      
        var o = 0;
      
        for (r = Object.getOwnPropertySymbols(e);
       o < r.length;
       o++)
            t.indexOf(r[o]) < 0 && Object.prototype.propertyIsEnumerable.call(e,
       r[o]) && (n[r[o]] = e[r[o]]);
      
    
    } return n;
     
  }
    function a(e,
   t,
   n,
   r) {
     var o,
     i = arguments.length,
     c = i < 3 ? t : null === r ? r = Object.getOwnPropertyDescriptor(t,
     n) : r;
     if ("object" == typeof Reflect && "function" == typeof Reflect.decorate)
        c = Reflect.decorate(e,
     t,
     n,
     r);
    
    else
        for (var a = e.length - 1;
     a >= 0;
     a--)
            (o = e[a]) && (c = (i < 3 ? o(c) : i > 3 ? o(t,
     n,
     c) : o(t,
     n)) || c);
     i > 3 && c && Object.defineProperty(t,
     n,
     c);
     return c;
     
  }
    function s(e,
   t) {
     return function (n,
     r) {
       t(n,
       r,
       e);
       
    };
     
  }
    function u(e,
   t) {
     if ("object" == typeof Reflect && "function" == typeof Reflect.metadata)
        return Reflect.metadata(e,
     t);
     
  }
    function l(e,
   t,
   n,
   r) {
     return new (n || (n = Promise))((function (o,
     i) {
       function c(e) {
         try {
          
        s(r.next(e));
          
    
        }
    catch (e) {
          
        i(e);
          
    
        } 
      } function a(e) {
         try {
          
        s(r.throw(e));
          
    
        }
    catch (e) {
          
        i(e);
          
    
        } 
      } function s(e) {
         var t;
         e.done ? o(e.value) : (t = e.value,
         t instanceof n ? t : new n((function (e) {
           e(t);
           
        }))).then(c,
         a);
         
      } s((r = r.apply(e,
       t || [])).next());
       
    }));
     
  }
    function f(e,
   t) {
     var n,
     r,
     o,
     i,
     c = {
       label: 0,
       sent: function () {
         if (1 & o[0])
            throw o[1];
         return o[1];
         
      },
       trys: [],
       ops: [] 
    };
     i = {
       next: a(0),
       throw: a(1),
       return: a(2) 
    };
     "function" == typeof Symbol && (i[Symbol.iterator] = function () {
       return this;
       
    });
     return i;
     function a(i) {
       return function (a) {
         return function (i) {
           if (n)
        throw new TypeError("Generator is already executing.");
           for (;
           c;
          )
        try {
            
            if (n = 1,
             r && (o = 2 & i[0] ? r.return : i[0] ? r.throw || ((o = r.return) && o.call(r),
             0) : r.next) && !(o = o.call(r,
             i[1])).done)
                return o;
            
            switch ((r = 0,
             o && (i = [2 & i[0],
             o.value]),
             i[0])) {
              
                case 0:
                case 1:
                    o = i;
              
                    break;
              
                case 4: return c.label++,
               {
                 value: i[1],
                 done: false 
              };
              
                case 5:
                    c.label++,
               r = i[1],
               i = [0];
              
                    continue;
              
                case 7:
                    i = c.ops.pop(),
               c.trys.pop();
              
                    continue;
              
                default:
                    if (!(o = c.trys,
               (o = o.length > 0 && o[o.length - 1]) || 6 !== i[0] && 2 !== i[0])) {
                
                        c = 0;
                
                        continue;
                
                    
              }
                    if (3 === i[0] && (!o || i[1] > o[0] && i[1] < o[3])) {
                
                        c.label = i[1];
                
                        break;
                
                    
              }
                    if (6 === i[0] && c.label < o[1]) {
                
                        c.label = o[1];
                
                        o = i;
                
                        break;
                
                    
              }
                    if (o && c.label < o[2]) {
                
                        c.label = o[2];
                
                        c.ops.push(i);
                
                        break;
                
                    
              }
                    o[2] && c.ops.pop(),
               c.trys.pop();
              
                    continue;
              
            
            }
            i = t.call(e,
             c);
            
        
          }
        catch (e) {
            
            i = [6,
             e];
            
            r = 0;
            
        
          }
        finally {
            
            n = o = 0;
            
        
          } if (5 & i[0])
        throw i[1];
           return {
             value: i[0] ? i[1] : undefined,
             done: true 
          };
           
        }([i,
         a]);
         
      };
       
    } 
  }
    function d(e,
   t) {
     for (var n in e)
        t.hasOwnProperty(n) || (t[n] = e[n]);
     
  }
    function p(e) {
     var t = "function" == typeof Symbol && Symbol.iterator,
     n = t && e[t],
     r = 0;
     if (n)
        return n.call(e);
     if (e && "number" == typeof e.length)
        return {
       next: function () {
         e && r >= e.length && (e = undefined);
         return {
           value: e && e[r++],
           done: !e 
        };
         
      } 
    };
     throw new TypeError(t ? "Object is not iterable." : "Symbol.iterator is not defined.");
     
  }
    function h(e,
   t) {
     var n = "function" == typeof Symbol && e[Symbol.iterator];
     if (!n)
        return e;
     var r,
     o,
     i = n.call(e),
     c = [];
     try {
      
        for (;
       (undefined === t || t-- > 0) && !(r = i.next()).done;
      )
            c.push(r.value);
      
    
    }
    catch (e) {
      
        o = {
         error: e 
      };
      
    
    }
    finally {
      
        try {
        
            if (r && !r.done && (n = i.return)) {
          
                n.call(i);
          
            
        }
        
      }
        finally {
        
            if (o)
                throw o.error;
        
        
      }
    
    } return c;
     
  }
    function b() {
     for (var e = [],
     t = 0;
     t < arguments.length;
     t++)
        e = e.concat(h(arguments[t]));
     return e;
     
  }
    function v() {
     for (var e = 0,
     t = 0,
     n = arguments.length;
     t < n;
     t++)
        e += arguments[t].length;
     var r = Array(e),
     o = 0;
     for (t = 0;
     t < n;
     t++)
        for (var i = arguments[t],
     c = 0,
     a = i.length;
     c < a;
     c++,
     o++)
            r[o] = i[c];
     return r;
     
  }
    function y(e) {
     return this instanceof y ? (this.v = e,
     this) : new y(e);
     
  }
    function m(e,
   t,
   n) {
     if (!Symbol.asyncIterator)
        throw new TypeError("Symbol.asyncIterator is not defined.");
     var r,
     o = n.apply(e,
     t || []),
     i = [];
     r = {
      
    };
     c("next");
     c("throw");
     c("return");
     r[Symbol.asyncIterator] = function () {
       return this;
       
    };
     return r;
     function c(e) {
       if (o[e]) {
        
        (r[e] = function (t) {
           return new Promise((function (n,
           r) {
             i.push([e,
             t,
             n,
             r]) > 1 || a(e,
             t);
             
          }));
           
        });
        
    
      } 
    } function a(e,
     t) {
       try {
        
        (n = o[e](t)).value instanceof y ? Promise.resolve(n.value.v).then(s,
         u) : l(i[0][2],
         n);
        
    
      }
    catch (e) {
        
        l(i[0][3],
         e);
        
    
      } var n;
       
    } function s(e) {
       a("next",
       e);
       
    } function u(e) {
       a("throw",
       e);
       
    } function l(e,
     t) {
       e(t);
       i.shift();
       if (i.length) {
        
        a(i[0][0],
         i[0][1]);
        
    
      } 
    } 
  }
    function g(e) {
     var t,
     n;
     t = {
      
    };
     r("next");
     r("throw",
     (function (e) {
       throw e;
       
    }));
     r("return");
     t[Symbol.iterator] = function () {
       return this;
       
    };
     return t;
     function r(r,
     o) {
       t[r] = e[r] ? function (t) {
         return (n = !n) ? {
           value: y(e[r](t)),
           done: "return" === r 
        } : o ? o(t) : t;
         
      } : o;
       
    } 
  }
    function _(e) {
     if (!Symbol.asyncIterator)
        throw new TypeError("Symbol.asyncIterator is not defined.");
     var t,
     n = e[Symbol.asyncIterator];
     return n ? n.call(e) : (e = p(e),
     t = {
      
    },
     r("next"),
     r("throw"),
     r("return"),
     t[Symbol.asyncIterator] = function () {
       return this;
       
    },
     t);
     function r(n) {
       t[n] = e[n] && function (t) {
         return new Promise((function (r,
         o) {
           (function (e,
           t,
           n,
           r) {
             Promise.resolve(r).then((function (t) {
               e({
                 value: t,
                 done: n 
              });
               
            }),
             t);
             
          })(r,
           o,
           (t = e[n](t)).done,
           t.value);
           
        }));
         
      };
       
    } 
  }
    function j(e,
   t) {
     Object.defineProperty ? Object.defineProperty(e,
     "raw",
     {
       value: t 
    }) : e.raw = t;
     return e;
     
  }
    function O(e) {
     if (e && e.__esModule)
        return e;
     var t = {
      
    };
     if (null != e)
        for (var n in e)
            Object.hasOwnProperty.call(e,
     n) && (t[n] = e[n]);
     t.default = e;
     return t;
     
  }
    function w(e) {
     return e && e.__esModule ? e : {
       default: e 
    };
     
  }
    function x(e,
   t) {
     if (!t.has(e))
        throw new TypeError("attempted to get private field on non-instance");
     return t.get(e);
     
  }
    function S(e,
   t,
   n) {
     if (!t.has(e))
        throw new TypeError("attempted to set private field on non-instance");
     t.set(e,
     n);
     return n;
     
  }

};



// ==========================================
// mod_009.js (617 bytes)
// ==========================================
// Webpack Module Index: 9
const webpackModule_9 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    var r = n(5),
   o = n(3),
   i = r.__importDefault(n(14)),
   c = n(24),
   a = function (e) {
     function t() {
       return null !== e && e.apply(this,
       arguments) || this;
       
    } r.__extends(t,
     e);
     t.prototype.beforeCreate = function () {
       if ("android" === c.Platform.iOS) {
        
        (window.addEventListener("load",
         (function () {
           return i.default.IOS.loaded();
           
        })),
         document.addEventListener("touchstart",
         (function () {
           
        }),
         true));
        
    
      } 
    };
     return t;
     
  }(o.Vue);
  
    t.default = a;
  

};



// ==========================================
// mod_014.js (7908 bytes)
// ==========================================
// Webpack Module Index: 14
const webpackModule_14 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    var r = n(5),
   o = n(24),
   i = r.__importDefault(n(49));
  
    function c(e) {
     for (var t = [],
     n = 1;
     n < arguments.length;
     n++)
        t[n - 1] = arguments[n];
     var r = function (e) {
       return Array.isArray(e) ? "<Array>" : "string" == typeof e ? e.startsWith('{"') ? "'" + e + "'" : JSON.stringify(e) : e.toString();
       
    };
     return e + "(" + t.map(r).join(", ") + ")";
     
  }
    function a(e,
   t,
   n) {
     console.log(e + ": " + c.apply(undefined,
     r.__spread([t],
     n)));
     
  }
    function s(e,
   t,
   n) {
     var o = n.value,
     i = t;
     n.value = function () {
       for (var e,
       t = [],
       n = 0;
       n < arguments.length;
       n++)
        t[n] = arguments[n];
       (e = this).send.apply(e,
       r.__spread([i],
       t));
       return o.apply(this,
       t);
       
    };
     
  }
    var u = function () {
     function e() {
       
    } e.prototype.send = function (e) {
       for (var t = [],
       n = 1;
       n < arguments.length;
       n++)
        t[n - 1] = arguments[n];
       if ("android" !== o.Platform.Android)
        a("Event sent via the event bridge is not allowed for this platform",
       e,
       t);
      
    else {
        
        var r = i.default(t[0]);
        
        console.log("send(" + e + ", args: " + r + ")");
        
        window.Android.send(e,
         r);
        
    
      } 
    };
     e.prototype.viewPagerEnabled = function (e) {
       
    };
     e.prototype.zoom = function (e) {
       
    };
     r.__decorate([s],
     e.prototype,
     "viewPagerEnabled",
     null);
     r.__decorate([s],
     e.prototype,
     "zoom",
     null);
     return e;
     
  }(),
   l = function () {
     function e() {
       
    } e.prototype.send = function (e) {
       for (var t = [],
       n = 1;
       n < arguments.length;
       n++)
        t[n - 1] = arguments[n];
       if ("android" !== o.Platform.iOS)
        a("Event sent via the event bridge is not allowed for this platform",
       e,
       t);
      
    else {
        
        var r = i.default(t[0]);
        
        window.webkit.messageHandlers.main.postMessage([e,
         r]);
        
    
      } 
    };
     e.prototype.filterFeed = function (e) {
       
    };
     e.prototype.haptic = function () {
       
    };
     e.prototype.intro = function (e) {
       
    };
     e.prototype.loaded = function () {
       
    };
     e.prototype.loadMoreProblems = function () {
       
    };
     e.prototype.openArchives = function () {
       
    };
     e.prototype.openProblem = function (e) {
       
    };
     e.prototype.showReminders = function () {
       
    };
     e.prototype.tappedAnnual = function () {
       
    };
     e.prototype.tappedBack = function () {
       
    };
     e.prototype.tappedClose = function () {
       
    };
     e.prototype.tappedCourseMap = function () {
       
    };
     e.prototype.tappedCourseMapItem = function (e) {
       
    };
     e.prototype.tappedDownload = function () {
       
    };
     e.prototype.tappedEndstateMainButton = function () {
       
    };
     e.prototype.tappedEndstateSecondaryButton = function () {
       
    };
     e.prototype.tappedMonthly = function () {
       
    };
     e.prototype.tappedNotifyMe = function (e) {
       
    };
     e.prototype.tappedPremiumButton = function () {
       
    };
     e.prototype.tappedPrivacy = function () {
       
    };
     e.prototype.tappedQuizCard = function (e) {
       
    };
     e.prototype.tappedLessonCard = function (e) {
       
    };
     e.prototype.tappedTos = function () {
       
    };
     e.prototype.playSound = function (e) {
       
    };
     e.prototype.startFirstLessonTapped = function () {
       
    };
     e.prototype.startOrContinueTapped = function () {
       
    };
     r.__decorate([s],
     e.prototype,
     "filterFeed",
     null);
     r.__decorate([s],
     e.prototype,
     "haptic",
     null);
     r.__decorate([s],
     e.prototype,
     "intro",
     null);
     r.__decorate([s],
     e.prototype,
     "loaded",
     null);
     r.__decorate([s],
     e.prototype,
     "loadMoreProblems",
     null);
     r.__decorate([s],
     e.prototype,
     "openArchives",
     null);
     r.__decorate([s],
     e.prototype,
     "openProblem",
     null);
     r.__decorate([s],
     e.prototype,
     "showReminders",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedAnnual",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedBack",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedClose",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedCourseMap",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedCourseMapItem",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedDownload",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedEndstateMainButton",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedEndstateSecondaryButton",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedMonthly",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedNotifyMe",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedPremiumButton",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedPrivacy",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedQuizCard",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedLessonCard",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedTos",
     null);
     r.__decorate([s],
     e.prototype,
     "playSound",
     null);
     r.__decorate([s],
     e.prototype,
     "startFirstLessonTapped",
     null);
     r.__decorate([s],
     e.prototype,
     "startOrContinueTapped",
     null);
     return e;
     
  }(),
   f = function () {
     function e() {
       this.Android = new u;
       this.IOS = new l;
       
    } e.prototype.send = function (e) {
       for (var t,
       n,
       i = [],
       c = 1;
       c < arguments.length;
       c++)
        i[c - 1] = arguments[c];
       "android" === o.Platform.Android ? (t = this.Android).send.apply(t,
       r.__spread([e],
       i)) : (n = this.IOS).send.apply(n,
       r.__spread([e],
       i));
       
    };
     e.prototype.analyticsEvent = function (e) {
       
    };
     e.prototype.blockIndexChanged = function (e) {
       
    };
     e.prototype.checkInteractiveState = function (e,
     t) {
       
    };
     e.prototype.closeLesson = function () {
       
    };
     e.prototype.codexAjaxRequest = function (e,
     t,
     n) {
       
    };
     e.prototype.lessonParsed = function (e) {
       
    };
     e.prototype.loaded = function () {
       
    };
     e.prototype.openDailyChallenge = function () {
       
    };
     e.prototype.openLearningPath = function (e) {
       
    };
     e.prototype.openLesson = function (e) {
       
    };
     e.prototype.openLessonV2 = function (e) {
       
    };
     e.prototype.reportBug = function () {
       
    };
     e.prototype.saveState = function (e) {
       
    };
     e.prototype.sendAnalytics = function (e) {
       
    };
     e.prototype.sendFeedback = function (e,
     t) {
       
    };
     e.prototype.showEndstate = function () {
       
    };
     e.prototype.showPaywall = function () {
       
    };
     e.prototype.showSolution = function (e) {
       
    };
     e.prototype.showWiki = function () {
       
    };
     e.prototype.submitAnswer = function (e,
     t) {
       
    };
     e.prototype.submitLessonReport = function (e) {
       
    };
     e.prototype.tappedContinue = function () {
       
    };
     e.prototype.tappedCourseLink = function (e) {
       
    };
     e.prototype.tappedKeepReadingLink = function () {
       
    };
     e.prototype.tappedSeriesItem = function (e) {
       
    };
     e.prototype.tappedCourseSearchCourse = function (e) {
       
    };
     e.prototype.tappedCourseSearchQuiz = function (e) {
       
    };
     e.prototype.tappedClose = function () {
       
    };
     e.prototype.playSound = function (e) {
       
    };
     r.__decorate([s],
     e.prototype,
     "analyticsEvent",
     null);
     r.__decorate([s],
     e.prototype,
     "blockIndexChanged",
     null);
     r.__decorate([s],
     e.prototype,
     "checkInteractiveState",
     null);
     r.__decorate([s],
     e.prototype,
     "closeLesson",
     null);
     r.__decorate([s],
     e.prototype,
     "codexAjaxRequest",
     null);
     r.__decorate([s],
     e.prototype,
     "lessonParsed",
     null);
     r.__decorate([s],
     e.prototype,
     "loaded",
     null);
     r.__decorate([s],
     e.prototype,
     "openDailyChallenge",
     null);
     r.__decorate([s],
     e.prototype,
     "openLearningPath",
     null);
     r.__decorate([s],
     e.prototype,
     "openLesson",
     null);
     r.__decorate([s],
     e.prototype,
     "openLessonV2",
     null);
     r.__decorate([s],
     e.prototype,
     "reportBug",
     null);
     r.__decorate([s],
     e.prototype,
     "saveState",
     null);
     r.__decorate([s],
     e.prototype,
     "sendAnalytics",
     null);
     r.__decorate([s],
     e.prototype,
     "sendFeedback",
     null);
     r.__decorate([s],
     e.prototype,
     "showEndstate",
     null);
     r.__decorate([s],
     e.prototype,
     "showPaywall",
     null);
     r.__decorate([s],
     e.prototype,
     "showSolution",
     null);
     r.__decorate([s],
     e.prototype,
     "showWiki",
     null);
     r.__decorate([s],
     e.prototype,
     "submitAnswer",
     null);
     r.__decorate([s],
     e.prototype,
     "submitLessonReport",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedContinue",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedCourseLink",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedKeepReadingLink",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedSeriesItem",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedCourseSearchCourse",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedCourseSearchQuiz",
     null);
     r.__decorate([s],
     e.prototype,
     "tappedClose",
     null);
     r.__decorate([s],
     e.prototype,
     "playSound",
     null);
     return e;
     
  }();
  
    t.default = new f;
  

};



// ==========================================
// mod_024.js (507 bytes)
// ==========================================
// Webpack Module Index: 24
const webpackModule_24 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    t.Platform = t.HTTPMethod = t.Feedback = undefined;
  
    (function (e) {
     e.positive = "positive";
     e.negative = "negative";
     
  })(t.Feedback || (t.Feedback = {
    
  }));
  
    (function (e) {
     e.GET = "GET";
     e.POST = "POST";
     
  })(t.HTTPMethod || (t.HTTPMethod = {
    
  }));
  
    (function (e) {
     e.Android = "android";
     e.iOS = "ios";
     
  })(t.Platform || (t.Platform = {
    
  }));
  

};



// ==========================================
// mod_026.js (3595 bytes)
// ==========================================
// Webpack Module Index: 26
const webpackModule_26 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    var r = n(5),
   o = n(3),
   i = r.__importDefault(n(83)),
   c = n(65),
   a = r.__importDefault(n(48)),
   s = r.__importDefault(n(105)),
   u = r.__importDefault(n(66)),
   l = r.__importDefault(n(113)),
   f = r.__importDefault(n(116)),
   d = r.__importDefault(n(14)),
   p = function (e) {
     function t() {
       var t = null !== e && e.apply(this,
       arguments) || this;
       t.client = new i.default;
       t.query = "";
       t.usingPopularQuery = false;
       t.suggestedQueries = ["python",
       "logic",
       "probability",
       "algebra",
       "physics",
       "calculus",
       "computer science",
       "math",
       "quantum",
       "chemistry"];
       t.showSearchResults = false;
       t.showNoResults = false;
       return t;
       
    } r.__extends(t,
     e);
     t.prototype.data = function () {
       return window.initialData;
       
    };
     t.prototype.usePopularQuery = function (e) {
       this.usingPopularQuery = true;
       this.query = e;
       
    };
     t.prototype.search = function () {
       var e;
       return r.__awaiter(this,
       undefined,
       undefined,
       (function () {
         var t;
         return r.__generator(this,
         (function (n) {
           switch (n.label) {
            
        case 0: return t = this,
             [4,
             i.default.search(this.query,
             null !== (e = this.identity) && undefined !== e ? e : "")];
            
        case 1: return t.searchResults = n.sent(),
             this.showSearchResults = true,
             this.searchResults.analytics.from_suggested_search = this.usingPopularQuery,
             d.default.sendAnalytics(this.searchResults.analytics),
             this.usingPopularQuery = false,
             this.showNoResults = 0 === this.searchResults.analytics.hits,
             this.$forceUpdate(),
             this.$nextTick(this.adjustSearchDropdownHeight),
             [2];
            
    
          } 
        }));
         
      }));
       
    };
     t.prototype.clearResults = function () {
       this.query = "";
       this.showSearchResults = false;
       this.$refs.search.value = "";
       this.$refs.search.focus();
       this.searchResults = undefined;
       
    };
     t.prototype.onQueryChanged = function (e) {
       e.length > 0 ? this.search() : this.clearResults();
       
    };
     t.prototype.tappedCourse = function (e,
     t) {
       var n = {
         course_id: e.course_id,
         course_search_position: t,
         action: c.CourseSearchEventAction.ClickedCourseCard,
         query_id: e.queryID 
      };
       d.default.tappedCourseSearchCourse({
         courseUrl: e.course_url,
         analytics: n 
      });
       
    };
     t.prototype.tappedQuiz = function (e,
     t) {
       var n = {
         course_id: e.course_id,
         quiz_id: e.quiz_id,
         query_id: e.queryID,
         quiz_position_clicked: t,
         action: c.CourseSearchEventAction.ClickedQuizCard 
      };
       d.default.tappedCourseSearchQuiz({
         quizUrl: e.quiz_url,
         analytics: n 
      });
       
    };
     t.prototype.tappedClose = function () {
       0 === this.query.length ? d.default.tappedClose() : this.clearResults();
       
    };
     t.prototype.handleScroll = function () {
       this.$refs.search.blur();
       
    };
     t.prototype.adjustSearchDropdownHeight = function () {
       var e = this;
       window.requestAnimationFrame((function () {
         var t = e.$refs.searchDropdown;
         if (t) {
          
        var n = parseInt(window.getComputedStyle(t).marginBottom,
           10) + 18,
           r = t.getBoundingClientRect().top,
           o = window.innerHeight;
          
        t.style.maxHeight = o - r - n + "px";
          
    
        } 
      }));
       
    };
     t.prototype.tappedOutsideSearch = function () {
       d.default.tappedClose();
       
    };
     t.prototype.mounted = function () {
       this.$refs.search.focus();
       document.addEventListener("click",
       this.tappedOutsideSearch);
       
    };
     t.prototype.destroyed = function () {
       window.removeEventListener("scroll",
       this.handleScroll);
       
    };
     return t = r.__decorate([o.Options({
       components: {
         App: a.default,
         CourseSearchGroup: s.default,
         CourseSearchCard: u.default,
         QuizSearchCard: l.default,
         CourseSearchNoResults: f.default 
      },
       watch: {
         query: function (e) {
           this.onQueryChanged(e);
           
        } 
      } 
    })],
     t);
     
  }(o.Vue);
  
    t.default = p;
  

};



// ==========================================
// mod_031.js (632 bytes)
// ==========================================
// Webpack Module Index: 31
const webpackModule_31 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    var r = n(5),
   o = n(3),
   i = n(15),
   c = r.__importDefault(n(66)),
   a = function (e) {
     function t() {
       return null !== e && e.apply(this,
       arguments) || this;
       
    } r.__extends(t,
     e);
     t.prototype.tappedCourse = function (e,
     t) {
       this.$emit("tapped-course",
       e,
       t + 1);
       
    };
     r.__decorate([i.Prop(Object)],
     t.prototype,
     "group",
     undefined);
     return t = r.__decorate([o.Options({
       components: {
         CourseSearchCard: c.default 
      },
       emits: ["tapped-course"] 
    })],
     t);
     
  }(o.Vue);
  
    t.default = a;
  

};



// ==========================================
// mod_032.js (1312 bytes)
// ==========================================
// Webpack Module Index: 32
const webpackModule_32 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    var r = n(5),
   o = n(3),
   i = n(15),
   c = r.__importDefault(n(67)),
   a = function (e) {
     function t() {
       var t = null !== e && e.apply(this,
       arguments) || this;
       t.showBlurb = false;
       return t;
       
    } r.__extends(t,
     e);
     Object.defineProperty(t.prototype,
     "courseName",
     {
       get: function () {
         var e;
         return (null === (e = this.course._highlightResult) || undefined === e ? undefined : e.course_name.value.length) > 0 ? this.course._highlightResult.course_name.value : this.course.course_name;
         
      },
       enumerable: false,
       configurable: true 
    });
     Object.defineProperty(t.prototype,
     "blurb",
     {
       get: function () {
         var e,
         t;
         if (this.showBlurb && (null === (t = null === (e = this.course._highlightResult) || undefined === e ? undefined : e.course_intro_text) || undefined === t ? undefined : t.value.length) > 0)
            return this.course._highlightResult.course_intro_text.value;
         
      },
       enumerable: false,
       configurable: true 
    });
     r.__decorate([i.Prop(Object)],
     t.prototype,
     "course",
     undefined);
     r.__decorate([i.Prop(Boolean)],
     t.prototype,
     "showBlurb",
     undefined);
     return t = r.__decorate([o.Options({
       components: {
         LazyImage: c.default 
      } 
    })],
     t);
     
  }(o.Vue);
  
    t.default = a;
  

};



// ==========================================
// mod_033.js (1663 bytes)
// ==========================================
// Webpack Module Index: 33
const webpackModule_33 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    var r = n(5),
   o = n(3),
   i = n(15),
   c = r.__importDefault(n(106)),
   a = function (e) {
     function t() {
       var t = null !== e && e.apply(this,
       arguments) || this;
       t.backgroundColor = "#efefef";
       t.loading = true;
       t.setLoadingState = function () {
         t.loading = false;
         
      };
       return t;
       
    } r.__extends(t,
     e);
     Object.defineProperty(t.prototype,
     "aspectRatio",
     {
       get: function () {
         if (this.width && this.height)
            return this.height / this.width * 100;
         
      },
       enumerable: false,
       configurable: true 
    });
     Object.defineProperty(t.prototype,
     "style",
     {
       get: function () {
         var e = {
           backgroundColor: this.backgroundColor 
        };
         this.width && (e.width = this.width + "px");
         this.loading && this.aspectRatio && (e.height = 0,
         e.paddingTop = this.aspectRatio + "%");
         return e;
         
      },
       enumerable: false,
       configurable: true 
    });
     t.prototype.mounted = function () {
       this.$el.addEventListener("load",
       this.setLoadingState);
       var e = c.default(this.$el);
       this.$el.onload = function () {
         this.setAttribute("data-fully-loaded",
         true);
         
      };
       e.observe();
       
    };
     t.prototype.beforeDestroy = function () {
       this.$el.removeEventListener("load",
       this.setLoadingState);
       
    };
     r.__decorate([i.Prop(String)],
     t.prototype,
     "backgroundColor",
     undefined);
     r.__decorate([i.Prop(Number)],
     t.prototype,
     "height",
     undefined);
     r.__decorate([i.Prop(Number)],
     t.prototype,
     "width",
     undefined);
     r.__decorate([i.Prop(String)],
     t.prototype,
     "lazySrc",
     undefined);
     r.__decorate([i.Prop(String)],
     t.prototype,
     "lazySrcset",
     undefined);
     return t;
     
  }(o.Vue);
  
    t.default = a;
  

};



// ==========================================
// mod_037.js (885 bytes)
// ==========================================
// Webpack Module Index: 37
const webpackModule_37 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    var r = n(5),
   o = n(3),
   i = n(15),
   c = r.__importDefault(n(67)),
   a = function (e) {
     function t() {
       var t = null !== e && e.apply(this,
       arguments) || this;
       t.imageWidth = 0;
       return t;
       
    } r.__extends(t,
     e);
     t.prototype.highlighted = function (e) {
       var t,
       n;
       return null !== (n = null === (t = this.quiz._highlightResult[e]) || undefined === t ? undefined : t.value) && undefined !== n ? n : "";
       
    };
     t.prototype.mounted = function () {
       var e = 2 * parseFloat(window.getComputedStyle(this.$el).paddingLeft);
       this.imageWidth = this.$el.offsetWidth + e;
       
    };
     r.__decorate([i.Prop(Object)],
     t.prototype,
     "quiz",
     undefined);
     return t = r.__decorate([o.Options({
       components: {
         LazyImage: c.default 
      } 
    })],
     t);
     
  }(o.Vue);
  
    t.default = a;
  

};



// ==========================================
// mod_039.js (496 bytes)
// ==========================================
// Webpack Module Index: 39
const webpackModule_39 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    var r = n(5),
   o = n(3),
   i = function (e) {
     function t() {
       return null !== e && e.apply(this,
       arguments) || this;
       
    } r.__extends(t,
     e);
     t.prototype.tappedDifferentSearch = function () {
       this.$emit("tapped-different-search");
       
    };
     return t = r.__decorate([o.Options({
       emits: ["tapped-different-search"] 
    })],
     t);
     
  }(o.Vue);
  
    t.default = i;
  

};



// ==========================================
// mod_052.js (401 bytes)
// ==========================================
// Webpack Module Index: 52
const webpackModule_52 = function (e, t, n) {
  
    "use strict";
  
    e.exports = function (e,
   t) {
     t || (t = {
      
    });
     return "string" != typeof (e = e && e.__esModule ? e.default : e) ? e : (/^['"].*['"]$/.test(e) && (e = e.slice(1, -1)), t.hash && (e += t.hash), /["'() \t\n]/.test(e) || t.needQuotes ? '"'.concat(e.replace(/"/g,
     '\\"').replace(/\n/g,
     "\\n"),
     '"') : e);
     
  };
  

};



// ==========================================
// mod_065.js (689 bytes)
// ==========================================
// Webpack Module Index: 65
const webpackModule_65 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    t.CourseSearchResultType = t.CourseSearchEventAction = undefined;
  
    (function (e) {
     e.ClickedCourseCard = "clicked_course_card";
     e.ClickedQuizCard = "clicked_quiz_card";
     
  })(t.CourseSearchEventAction || (t.CourseSearchEventAction = {
    
  }));
  
    (function (e) {
     e.Courses = "courses";
     e.CoursesAndQuizzes = "courses_and_quizzes";
     e.NoResults = "no_results";
     e.Quizzes = "quizzes";
     e.SearchGroup = "search_group";
     e.SearchGroupAndQuizzes = "search_group_and_quizzes";
     
  })(t.CourseSearchResultType || (t.CourseSearchResultType = {
    
  }));
  

};



// ==========================================
// mod_081.js (287 bytes)
// ==========================================
// Webpack Module Index: 81
const webpackModule_81 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    var r = n(5),
   o = n(4),
   i = r.__importDefault(n(82));
  
    r.__importDefault(n(121));
  
    o.createApp(i.default).mount("#app");
  

};



// ==========================================
// mod_083.js (2388 bytes)
// ==========================================
// Webpack Module Index: 83
const webpackModule_83 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    var r = n(5),
   o = r.__importDefault(n(84)),
   i = n(65),
   c = o.default("XRSHSPDRBU",
   "de2a5a4e3450e1ba35822a37457eac88");
  
    function a(e) {
     var t,
     n,
     r,
     o,
     c = e[0],
     a = e[1],
     s = e[2];
     o = c.hits.length > 0 ? a.hits.length > 0 ? i.CourseSearchResultType.SearchGroupAndQuizzes : i.CourseSearchResultType.SearchGroup : a.hits.length > 0 && s.hits.length > 0 ? i.CourseSearchResultType.CoursesAndQuizzes : a.hits.length > 0 ? i.CourseSearchResultType.Courses : s.hits.length > 0 ? i.CourseSearchResultType.Quizzes : i.CourseSearchResultType.NoResults;
     return {
       is_course_search: true,
       course_query_id: null !== (t = s.queryID) && undefined !== t ? t : "",
       quiz_query_id: null !== (n = a.queryID) && undefined !== n ? n : "",
       course_search_group_query_id: null !== (r = c.queryID) && undefined !== r ? r : "",
       course_search_results_type: o,
       hits: c.hits.length + s.hits.length + a.hits.length,
       from_suggested_search: false,
       search_type: "course_search" 
    };
     
  }
    var s = function () {
     function e() {
       
    } e.search = function (e,
     t,
     n) {
       undefined === n && (n = false);
       return r.__awaiter(this,
       undefined,
       undefined,
       (function () {
         return r.__generator(this,
         (function (t) {
           return [2,
           new Promise((function (t) {
             var o = {
               clickAnalytics: true,
               userToken: "demouser" 
            },
             i = n ? [{
               params: o,
               indexName: "brilliant-course-search-groups",
               query: e 
            },
             {
               params: o,
               indexName: "brilliant-course-quizzes-staff-only",
               query: e 
            },
             {
               params: o,
               indexName: "brilliant-courses-staff-only",
               query: e 
            }] : [{
               params: o,
               indexName: "brilliant-course-search-groups",
               query: e 
            },
             {
               params: o,
               indexName: "brilliant-course-quizzes",
               query: e 
            },
             {
               params: o,
               indexName: "brilliant-courses",
               query: e 
            }];
             c.search(i,
             (function (e,
             n) {
               var o,
               i = n.results,
               c = i[0].hits,
               s = i[1].hits,
               u = i[2].hits;
               s.forEach((function (e) {
                 if (undefined !== i[1].queryID) {
                  
            (e.queryID = i[1].queryID);
                  
        
                } 
              }));
               u.forEach((function (e) {
                 if (undefined !== i[2].queryID) {
                  
            (e.queryID = i[2].queryID);
                  
        
                } 
              }));
               if (c.length > 0) {
                
            ((o = r.__read(c,
                 1)[0]).queryID = i[0].queryID);
                
        
              } t({
                 courseSearchGroup: o,
                 quizzes: s,
                 courses: u,
                 analytics: a(i) 
              });
               
            }));
             
          }))];
           
        }));
         
      }));
       
    };
     return e;
     
  }();
  
    t.default = s;
  

};



// ==========================================
// mod_121.js (178 bytes)
// ==========================================
// Webpack Module Index: 121
const webpackModule_121 = function (e, t, n) {
  
    "use strict";
  
    Object.defineProperty(t,
   "__esModule",
   {
     value: true 
  });
  
    t.default = {
    
  };
  

};

