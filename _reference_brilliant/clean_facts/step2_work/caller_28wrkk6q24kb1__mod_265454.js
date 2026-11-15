// Chunk: 28wrkk6q24kb1.js
// Module IDs: 265454, 342118, 890414, 662055, 599196
const moduleFactory = e => {
  
    "use strict";
  
    var t,
   r,
   n,
   a,
   o,
   i,
   s,
   l,
   d,
   u = e.i(566806),
   p = e.i(130197),
   c = e.i(473832);
  
    function h(e) {
     var t = false;
     return function () {
       t || (console.warn(e),
       t = true);
       
    };
     
  }
    h("\n>> Error, via react-flip-move <<\n\nYou provided a stateless functional component as a child to <FlipMove>. Unfortunately, SFCs aren't supported, because Flip Move needs access to the backing instances via refs, and SFCs don't have a public instance that holds that info.\n\nPlease wrap your components in a native element (eg. <div>), or a non-functional component.\n");
  
    h("\n>> Error, via react-flip-move <<\n\nYou provided a primitive (text or number) node as a child to <FlipMove>. Flip Move needs containers with unique keys to move children around.\n\nPlease wrap your value in a native element (eg. <span>), or a component.\n");
  
    var g = h("\n>> Warning, via react-flip-move <<\n\nWhen using \"wrapperless\" mode (by supplying 'typeName' of 'null'), strange things happen when the direct parent has the default \"static\" position.\n\nFlipMove has added 'position: relative' to this node, to ensure Flip Move animates correctly.\n\nTo avoid seeing this warning, simply apply a non-static position to that parent node.\n"),
   m = h("\n>> Warning, via react-flip-move <<\n\nOne or more of Flip Move's child elements have the html attribute 'disabled' set to true.\n\nPlease note that this will cause animations to break in Internet Explorer 11 and below. Either remove the disabled attribute or set 'animation' to false.\n"),
   f = {
     elevator: {
       from: {
         transform: "scale(0)",
         opacity: "0" 
      },
       to: {
         transform: "",
         opacity: "" 
      } 
    },
     fade: {
       from: {
         opacity: "0" 
      },
       to: {
         opacity: "" 
      } 
    },
     accordionVertical: {
       from: {
         transform: "scaleY(0)",
         transformOrigin: "center top" 
      },
       to: {
         transform: "",
         transformOrigin: "center top" 
      } 
    },
     accordionHorizontal: {
       from: {
         transform: "scaleX(0)",
         transformOrigin: "left center" 
      },
       to: {
         transform: "",
         transformOrigin: "left center" 
      } 
    },
     none: null 
  },
   v = {
     elevator: {
       from: {
         transform: "scale(1)",
         opacity: "1" 
      },
       to: {
         transform: "scale(0)",
         opacity: "0" 
      } 
    },
     fade: {
       from: {
         opacity: "1" 
      },
       to: {
         opacity: "0" 
      } 
    },
     accordionVertical: {
       from: {
         transform: "scaleY(1)",
         transformOrigin: "center top" 
      },
       to: {
         transform: "scaleY(0)",
         transformOrigin: "center top" 
      } 
    },
     accordionHorizontal: {
       from: {
         transform: "scaleX(1)",
         transformOrigin: "left center" 
      },
       to: {
         transform: "scaleX(0)",
         transformOrigin: "left center" 
      } 
    },
     none: null 
  },
   y = "elevator",
   b = function (e,
   t) {
     for (var r = 0;
     r < t.length;
     r++)
        if (e(t[r],
     r,
     t))
            return t[r];
     
  },
   x = function (e,
   t) {
     for (var r = 0;
     r < t.length;
     r++)
        if (!e(t[r],
     r,
     t))
            return false;
     return true;
     
  },
   w = function (e) {
     return (w = Array.isArray || function (e) {
       return "[object Array]" === Object.prototype.toString.call(e);
       
    })(e);
     
  },
   k = (t = function (e) {
     return e.replace(/([A-Z])/g,
     "-$1").toLowerCase();
     
  },
   r = {
    
  },
   function (e) {
     r[e] || (r[e] = t(e));
     return r[e];
     
  }),
   A = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (e) {
     return typeof e;
     
  } : function (e) {
     return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
     
  },
   D = function (e,
   t) {
     if (!(e instanceof t))
        throw TypeError("Cannot call a class as a function");
     
  },
   P = Object.assign || function (e) {
     for (var t = 1;
     t < arguments.length;
     t++) {
      
        var r = arguments[t];
      
        for (var n in r)
            Object.prototype.hasOwnProperty.call(r,
       n) && (e[n] = r[n]);
      
    
    } return e;
     
  },
   N = function (e,
   t) {
     if ("function" != typeof t && null !== t)
        throw TypeError("Super expression must either be null or a function, not " + typeof t);
     e.prototype = Object.create(t && t.prototype,
     {
       constructor: {
         value: e,
         enumerable: false,
         writable: true,
         configurable: true 
      } 
    });
     if (t) {
      
        (Object.setPrototypeOf ? Object.setPrototypeOf(e,
       t) : e.__proto__ = t);
      
    
    } 
  },
   S = function (e,
   t) {
     if (!e)
        throw ReferenceError("this hasn't been initialised - super() hasn't been called");
     return t && ("object" == typeof t || "function" == typeof t) ? t : e;
     
  };
  
    function R(e) {
     var t = e.domNode,
     r = e.styles;
     Object.keys(r).forEach(function (e) {
       t.style.setProperty(k(e),
       r[e]);
       
    });
     
  }
    var C = function (e) {
     var t = e.childDomNode,
     r = e.parentDomNode,
     n = e.getPosition,
     a = n(r),
     o = n(t),
     i = o.top,
     s = o.left,
     l = o.right,
     d = o.bottom,
     u = o.width,
     p = o.height;
     return {
       top: i - a.top,
       left: s - a.left,
       right: a.right - l,
       bottom: a.bottom - d,
       width: u,
       height: p 
    };
     
  },
   E = function (e) {
     var t = e.childDomNode,
     r = e.childBoundingBox,
     n = e.parentBoundingBox,
     a = e.getPosition,
     o = {
       top: 0,
       left: 0,
       right: 0,
       bottom: 0,
       height: 0,
       width: 0 
    },
     i = r || o,
     s = n || o,
     l = a(t),
     d = {
       top: l.top - s.top,
       left: l.left - s.left 
    };
     return [i.left - d.left,
     i.top - d.top];
     
  },
   j = function (e,
   t) {
     var r = e.domNode,
     n = e.boundingBox;
     if (r && n) {
      
        var a = window.getComputedStyle(r),
       o = ["margin-top",
       "margin-left",
       "margin-right"].reduce(function (e,
       t) {
         var r,
         n = a.getPropertyValue(t);
         return P({
          
        },
         e,
         ((r = {
          
        })[t] = Number(n.replace("px",
         "")),
         r));
         
      },
       {
        
      });
      
        R({
         domNode: r,
         styles: {
           position: "absolute",
           top: ("bottom" === t ? n.top - n.height : n.top) - o["margin-top"] + "px",
           left: n.left - o["margin-left"] + "px",
           right: n.right - o["margin-right"] + "px" 
        } 
      });
      
    
    } 
  },
   F = function (e) {
     var t = e.domNode,
     r = e.parentData,
     n = e.getPosition,
     a = r.domNode,
     o = r.boundingBox;
     if (a && o) {
      
        R({
         domNode: t,
         styles: {
           height: "0" 
        } 
      });
      
        var i = o.height - n(a).height;
      
        R({
         domNode: t,
         styles: {
           height: i > 0 ? i + "px" : "0" 
        } 
      });
      
    
    } 
  },
   T = function (e) {
     if ("u" < typeof HTMLElement)
        return null;
     if (e instanceof HTMLElement)
        return e;
     var t = (0,
     c.findDOMNode)(e);
     return t && t.nodeType === Node.TEXT_NODE ? null : t;
     
  },
   I = function (e,
   t) {
     var r = t.delay,
     n = t.duration,
     a = t.staggerDurationBy,
     o = t.staggerDelayBy,
     i = t.easing;
     r += e * o;
     n += e * a;
     return ["transform",
     "opacity"].map(function (e) {
       return e + " " + n + "ms " + i + " " + r + "ms";
       
    }).join(", ");
     
  },
   B = function () {
     var e = {
       transition: "transitionend",
       "-o-transition": "oTransitionEnd",
       "-moz-transition": "transitionend",
       "-webkit-transition": "webkitTransitionEnd" 
    };
     if ("u" < typeof document)
        return "";
     var t = document.createElement("fakeelement"),
     r = b(function (e) {
       return undefined !== t.style.getPropertyValue(e);
       
    },
     Object.keys(e));
     return r ? e[r] : "";
     
  }(),
   O = !B;
  
    function H(e) {
     return e.key || "";
     
  }
    function M(e) {
     return p.Children.toArray(e);
     
  }
    var z = (n = function (e) {
     function t() {
       var r,
       n;
       D(this,
       t);
       for (var a = arguments.length,
       o = Array(a),
       i = 0;
       i < a;
       i++)
        o[i] = arguments[i];
       r = n = S(this,
       e.call.apply(e,
       [this].concat(o)));
       n.state = {
         children: M(n.props ? n.props.children : []).map(function (e) {
           return P({
            
          },
           e,
           {
             element: e,
             appearing: true 
          });
           
        }) 
      };
       n.childrenData = {
        
      };
       n.parentData = {
         domNode: null,
         boundingBox: null 
      };
       n.heightPlaceholderData = {
         domNode: null 
      };
       n.remainingAnimations = 0;
       n.childrenToAnimate = [];
       n.findDOMContainer = function () {
         var e = c.default.findDOMNode(n),
         t = e && e.parentNode;
         if (t && t instanceof HTMLElement) {
          
        ("static" === window.getComputedStyle(t).position && (t.style.position = "relative",
           g()),
           n.parentData.domNode = t);
          
    
        } 
      };
       n.runAnimation = function () {
         var e = n.state.children.filter(n.doesChildNeedToBeAnimated),
         t = e.map(function (e) {
           return n.computeInitialStyles(e);
           
        });
         e.forEach(function (e,
         r) {
           n.remainingAnimations += 1;
           n.childrenToAnimate.push(H(e));
           n.animateChild(e,
           r,
           t[r]);
           
        });
         if ("function" == typeof n.props.onStartAll) {
          
        n.callChildrenHook(n.props.onStartAll);
          
    
        } 
      };
       n.doesChildNeedToBeAnimated = function (e) {
         if (!H(e))
        return false;
         var t = n.getChildData(H(e)),
         r = t.domNode,
         a = t.boundingBox,
         o = n.parentData.boundingBox;
         if (!r)
        return false;
         var i = n.props,
         s = i.appearAnimation,
         l = i.enterAnimation,
         d = i.leaveAnimation,
         u = i.getPosition,
         p = e.appearing && s,
         c = e.entering && l,
         h = e.leaving && d;
         if (p || c || h)
        return true;
         var g = E({
           childDomNode: r,
           childBoundingBox: a,
           parentBoundingBox: o,
           getPosition: u 
        }),
         m = g[0],
         f = g[1];
         return 0 !== m || 0 !== f;
         
      };
       return S(n,
       r);
       
    } N(t,
     e);
     t.prototype.componentDidMount = function () {
       if (null === this.props.typeName) {
        
        this.findDOMContainer();
        
    
      } if (this.props.appearAnimation && !this.isAnimationDisabled(this.props)) {
        
        (this.prepForAnimation(),
         this.runAnimation());
        
    
      } 
    };
     t.prototype.componentDidUpdate = function (e) {
       if (null === this.props.typeName) {
        
        this.findDOMContainer();
        
    
      } (function (e,
       t) {
         if (e === t)
        return true;
         var r = !w(e) || !w(t),
         n = e.length !== t.length;
         return !r && !n && x(function (e,
         r) {
           return e === t[r];
           
        },
         e);
         
      }(M(this.props.children).map(function (e) {
         return e.key;
         
      }),
       M(e.children).map(function (e) {
         return e.key;
         
      })) || this.isAnimationDisabled(this.props) || (this.prepForAnimation(),
       this.runAnimation()));
       
    };
     t.prototype.calculateNextSetOfChildren = function (e) {
       var t = this,
       r = e.map(function (e) {
         var r = t.findChildByKey(e.key);
         return P({
          
        },
         e,
         {
           element: e,
           entering: !r || r.leaving 
        });
         
      }),
       n = 0;
       this.state.children.forEach(function (a,
       o) {
         if (!b(function (e) {
           return e.key === H(a);
           
        },
         e) && t.props.leaveAnimation) {
          
        var i = P({
            
          },
           a,
           {
             leaving: true 
          }),
           s = o + n;
          
        r.splice(s,
           0,
           i);
          
        n += 1;
          
    
        } 
      });
       return r;
       
    };
     t.prototype.prepForAnimation = function () {
       var e = this,
       t = this.props,
       r = t.leaveAnimation,
       n = t.maintainContainerHeight,
       a = t.getPosition;
       if (r) {
        
        (this.state.children.filter(function (e) {
           return e.leaving;
           
        }).forEach(function (t) {
           var r = e.getChildData(H(t));
           if (!e.isAnimationDisabled(e.props) && r.domNode && r.domNode.disabled) {
            
            m();
            
        
          } if (r.boundingBox) {
            
            j(r,
             e.props.verticalAlignment);
            
        
          } 
        }),
         n && this.heightPlaceholderData.domNode && F({
           domNode: this.heightPlaceholderData.domNode,
           parentData: this.parentData,
           getPosition: a 
        }));
        
    
      } this.state.children.forEach(function (t) {
         var r = e.getChildData(H(t)).domNode;
         if (r) {
          
        (t.entering || t.leaving || R({
             domNode: r,
             styles: {
               transition: "" 
            } 
          }));
          
    
        } 
      });
       
    };
     t.prototype.UNSAFE_componentWillReceiveProps = function (e) {
       this.updateBoundingBoxCaches();
       var t = M(e.children);
       this.setState({
         children: this.isAnimationDisabled(e) ? t.map(function (e) {
           return P({
            
          },
           e,
           {
             element: e 
          });
           
        }) : this.calculateNextSetOfChildren(t) 
      });
       
    };
     t.prototype.animateChild = function (e,
     t,
     r) {
       var n = this,
       a = this.getChildData(H(e)).domNode;
       if (a) {
        
        (R({
           domNode: a,
           styles: r 
        }),
         this.props.onStart && this.props.onStart(e,
         a),
         requestAnimationFrame(function () {
           requestAnimationFrame(function () {
             var r = {
               transition: I(t,
               n.props),
               transform: "",
               opacity: "" 
            };
             e.appearing && n.props.appearAnimation ? r = P({
              
            },
             r,
             n.props.appearAnimation.to) : e.entering && n.props.enterAnimation ? r = P({
              
            },
             r,
             n.props.enterAnimation.to) : e.leaving && n.props.leaveAnimation && (r = P({
              
            },
             r,
             n.props.leaveAnimation.to));
             R({
               domNode: a,
               styles: r 
            });
             
          });
           
        }),
         this.bindTransitionEndHandler(e));
        
    
      } 
    };
     t.prototype.bindTransitionEndHandler = function (e) {
       var t = this,
       r = this.getChildData(H(e)).domNode;
       if (r) {
        
        r.addEventListener(B,
         function n(a) {
           if (a.target === r) {
            
            (r.style.transition = "",
             t.triggerFinishHooks(e,
             r),
             r.removeEventListener(B,
             n),
             e.leaving && t.removeChildData(H(e)));
            
        
          } 
        });
        
    
      } 
    };
     t.prototype.triggerFinishHooks = function (e,
     t) {
       var r = this;
       if (this.props.onFinish && this.props.onFinish(e,
       t),
       this.remainingAnimations -= 1,
       0 === this.remainingAnimations) {
        
        var n = this.state.children.filter(function (e) {
           return !e.leaving;
           
        }).map(function (e) {
           return P({
            
          },
           e,
           {
             element: e.element,
             appearing: false,
             entering: false 
          });
           
        });
        
        this.setState({
           children: n 
        },
         function () {
           if ("function" == typeof r.props.onFinishAll) {
            
            r.callChildrenHook(r.props.onFinishAll);
            
        
          } r.childrenToAnimate = [];
           
        });
        
        if (this.heightPlaceholderData.domNode) {
          
            (this.heightPlaceholderData.domNode.style.height = "0");
          
        
        }
    
      } 
    };
     t.prototype.callChildrenHook = function (e) {
       var t = this,
       r = [],
       n = [];
       this.childrenToAnimate.forEach(function (e) {
         var a = t.findChildByKey(e);
         if (a) {
          
        (r.push(a),
           t.hasChildData(e) && n.push(t.getChildData(e).domNode));
          
    
        } 
      });
       e(r,
       n);
       
    };
     t.prototype.updateBoundingBoxCaches = function () {
       var e = this,
       t = this.parentData.domNode;
       if (t) {
        
        this.parentData.boundingBox = this.props.getPosition(t);
        
        var r = [];
        
        this.state.children.forEach(function (n) {
           var a = H(n);
           if (!a || !e.hasChildData(a))
            return void r.push(null);
           var o = e.getChildData(a);
           o.domNode && n ? r.push(C({
             childDomNode: o.domNode,
             parentDomNode: t,
             getPosition: e.props.getPosition 
          })) : r.push(null);
           
        });
        
        this.state.children.forEach(function (t,
         n) {
           var a = H(t),
           o = r[n];
           if (a) {
            
            e.setChildData(a,
             {
               boundingBox: o 
            });
            
        
          } 
        });
        
    
      } 
    };
     t.prototype.computeInitialStyles = function (e) {
       if (e.appearing)
        return this.props.appearAnimation ? this.props.appearAnimation.from : {
        
      };
       if (e.entering)
        return this.props.enterAnimation ? P({
         position: "",
         top: "",
         left: "",
         right: "",
         bottom: "" 
      },
       this.props.enterAnimation.from) : {
        
      };
       if (e.leaving)
        return this.props.leaveAnimation ? this.props.leaveAnimation.from : {
        
      };
       var t = this.getChildData(H(e)),
       r = t.domNode,
       n = t.boundingBox,
       a = this.parentData.boundingBox;
       if (!r)
        return {
        
      };
       var o = E({
         childDomNode: r,
         childBoundingBox: n,
         parentBoundingBox: a,
         getPosition: this.props.getPosition 
      });
       return {
         transform: "translate(" + o[0] + "px, " + o[1] + "px)" 
      };
       
    };
     t.prototype.isAnimationDisabled = function (e) {
       return O || e.disableAllAnimations || 0 === e.duration && 0 === e.delay && 0 === e.staggerDurationBy && 0 === e.staggerDelayBy;
       
    };
     t.prototype.findChildByKey = function (e) {
       return b(function (t) {
         return H(t) === e;
         
      },
       this.state.children);
       
    };
     t.prototype.hasChildData = function (e) {
       return Object.prototype.hasOwnProperty.call(this.childrenData,
       e);
       
    };
     t.prototype.getChildData = function (e) {
       return this.hasChildData(e) ? this.childrenData[e] : {
        
      };
       
    };
     t.prototype.setChildData = function (e,
     t) {
       this.childrenData[e] = P({
        
      },
       this.getChildData(e),
       t);
       
    };
     t.prototype.removeChildData = function (e) {
       delete this.childrenData[e];
       this.setState(function (t) {
         return P({
          
        },
         t,
         {
           children: t.children.filter(function (t) {
             return t.element.key !== e;
             
          }) 
        });
         
      });
       
    };
     t.prototype.createHeightPlaceholder = function () {
       var e = this,
       t = this.props.typeName;
       return (0,
       p.createElement)("ul" === t || "ol" === t ? "li" : "div",
       {
         key: "height-placeholder",
         ref: function (t) {
           e.heightPlaceholderData.domNode = t;
           
        },
         style: {
           visibility: "hidden",
           height: 0 
        } 
      });
       
    };
     t.prototype.childrenWithRefs = function () {
       var e = this;
       return this.state.children.map(function (t) {
         return (0,
         p.cloneElement)(t.element,
         {
           ref: function (r) {
             if (r) {
              
            var n = T(r);
              
            e.setChildData(H(t),
               {
                 domNode: n 
              });
              
        
            } 
          } 
        });
         
      });
       
    };
     t.prototype.render = function () {
       var e = this,
       t = this.props,
       r = t.typeName,
       n = t.delegated,
       a = t.leaveAnimation,
       o = t.maintainContainerHeight,
       i = this.childrenWithRefs();
       if (a && o && i.push(this.createHeightPlaceholder()),
       !r)
        return i;
       var s = P({
        
      },
       n,
       {
         children: i,
         ref: function (t) {
           e.parentData.domNode = t;
           
        } 
      });
       return (0,
       p.createElement)(r,
       s);
       
    };
     return t;
     
  }(p.Component),
   o = a = function (e) {
     function t() {
       D(this,
       t);
       return S(this,
       e.apply(this,
       arguments));
       
    } N(t,
     e);
     t.prototype.checkChildren = function (e) {
       
    };
     t.prototype.convertProps = function (e) {
       var t = {
         children: e.children,
         easing: e.easing,
         onStart: e.onStart,
         onFinish: e.onFinish,
         onStartAll: e.onStartAll,
         onFinishAll: e.onFinishAll,
         typeName: e.typeName,
         disableAllAnimations: e.disableAllAnimations,
         getPosition: e.getPosition,
         maintainContainerHeight: e.maintainContainerHeight,
         verticalAlignment: e.verticalAlignment,
         duration: this.convertTimingProp("duration"),
         delay: this.convertTimingProp("delay"),
         staggerDurationBy: this.convertTimingProp("staggerDurationBy"),
         staggerDelayBy: this.convertTimingProp("staggerDelayBy"),
         appearAnimation: this.convertAnimationProp(e.appearAnimation,
         f),
         enterAnimation: this.convertAnimationProp(e.enterAnimation,
         f),
         leaveAnimation: this.convertAnimationProp(e.leaveAnimation,
         v),
         delegated: {
          
        } 
      };
       this.checkChildren(t.children);
       var r = Object.keys(t),
       n = function (e) {
         var t = arguments.length > 1 && undefined !== arguments[1] ? arguments[1] : [],
         r = {
          
        };
         Object.keys(e).forEach(function (n) {
           if (-1 === t.indexOf(n)) {
            
        (r[n] = e[n]);
            
    
          } 
        });
         return r;
         
      }(this.props,
       r);
       n.style = P({
         position: "relative" 
      },
       n.style);
       t.delegated = n;
       return t;
       
    };
     t.prototype.convertTimingProp = function (e) {
       var r = this.props[e],
       n = "number" == typeof r ? r : parseInt(r,
       10);
       return isNaN(n) ? t.defaultProps[e] : n;
       
    };
     t.prototype.convertAnimationProp = function (e,
     t) {
       switch (undefined === e ? "undefined" : A(e)) {
        
        case "boolean": return t[e ? y : "none"];
        
        case "string":
            if (-1 === Object.keys(t).indexOf(e))
                return t[y];
        
            return t[e];
        
        default: return e;
        
    
      } 
    };
     t.prototype.render = function () {
       return p.default.createElement(n,
       this.convertProps(this.props));
       
    };
     return t;
     
  }(p.Component),
   a.defaultProps = {
     easing: "ease-in-out",
     duration: 350,
     delay: 0,
     staggerDurationBy: 0,
     staggerDelayBy: 0,
     typeName: "div",
     enterAnimation: y,
     leaveAnimation: y,
     disableAllAnimations: false,
     getPosition: function (e) {
       return e.getBoundingClientRect();
       
    },
     maintainContainerHeight: false,
     verticalAlignment: "top" 
  },
   o),
   L = e.i(506583);
  
    e.i(862996);
  
    var _ = e.i(463866);
  
    e.i(135548);
  
    var W = e.i(77511),
   $ = e.i(882237),
   U = e.i(931432),
   q = e.i(61739),
   V = e.i(513257);
  
    let X = ({
     delay: e = 0,
     duration: t,
     end: r,
     start: n,
     styles: a 
  }) => {
     let [o,
     i] = (0,
     p.useState)(n);
     (0,
     p.useEffect)(() => {
       let a,
       o;
       function s(e) {
         o || (o = e);
         let l = e - o,
         d = n + l / t * (r - n);
         if ((n < r && d > r || r < n && d < r)) {
          
        (d = r);
          
    
        } i(Math.floor(d));
         if (l < t) {
          
        (a = requestAnimationFrame(s));
          
    
        } 
      } n !== r && setTimeout(() => {
         a = requestAnimationFrame(s);
         
      },
       e);
       return () => {
         if (a) {
          
        cancelAnimationFrame(a);
          
    
        } 
      };
       
    },
     [n,
     r,
     t,
     e]);
     return (0,
     u.jsx)(V.Span,
     {
       styles: a,
       children: o 
    });
     
  },
   Y = {
     "--leagues-row-movement-duration": "1000ms",
     "--leagues-row-raise-drop-duration": "700ms" 
  };
  
    var Z = ((i = {
    
  }).Demotion = "Demotion",
   i.Promotion = "Promotion",
   i.Neutral = "Neutral",
   i),
   G = ((s = {
    
  }).Start = "Start",
   s),
   K = ((l = {
    
  }).Ready = "Ready",
   l.RaisingRow = "RaisingRow",
   l.MovingRow = "MovingRow",
   l.DroppingRow = "DroppingRow",
   l.Finished = "Finished",
   l);
  
    let {
     DroppingRow: J,
     Finished: Q,
     MovingRow: ee,
     RaisingRow: et,
     Ready: er 
  } = K,
   en = {
     [er]: {
       listenersToGoNext: [{
         eventName: "Start" 
      }],
       next: et 
    },
     [et]: {
       delay: 1200,
       duration: 700,
       next: ee 
    },
     [ee]: {
       duration: 1e3,
       next: J 
    },
     [J]: {
       duration: 700,
       next: Q 
    },
     [Q]: {
      
    } 
  };
  
    var ea = ((d = {
    
  }).Starting = "Starting",
   d.InProgress = "InProgress",
   d);
  
    let eo = {
     animationState: undefined,
     fireEvent: undefined,
     hasStateHappened: undefined,
     stateIsHappening: undefined 
  };
  
    e.i(622015);
  
    var ei = e.i(252333),
   es = e.i(320585);
  
    let {
     DroppingRow: el,
     MovingRow: ed,
     RaisingRow: eu,
     Ready: ep 
  } = K,
   ec = ei.css.raw({
     alignItems: "center",
     justifyContent: "center",
     minW: "24px",
     position: "relative" 
  }),
   eh = ei.css.raw({
     overflow: "hidden",
     position: "relative",
     textAlign: "center",
     textOverflow: "ellipsis",
     whiteSpace: "nowrap",
     zIndex: "relativeFront" 
  }),
   eg = ei.css.raw({
     position: "absolute",
     top: "0",
     "&[data-fade-in]": {
       animation: "fadeIn var(--leagues-row-raise-drop-duration) ease-in-out forwards" 
    } 
  }),
   em = ei.css.raw({
     position: "relative",
     textAlign: "center",
     transition: "background-color var(--leagues-row-raise-drop-duration) ease-in-out",
     zIndex: "relativeFront" 
  });
  
    function ef(e) {
     return [es.token.var("colors.yellow.500"),
     es.token.var("colors.gray.400"),
     es.token.var("colors.orange.400")][e - 1];
     
  }
    let ev = ({
     leaderboardZone: e,
     linearAnimation: t,
     me: r,
     prevLeaderboardZone: n,
     prevRank: a,
     rank: o 
  }) => {
     let {
       stateIsHappening: i 
    } = t || eo,
     s = (0,
     p.useId)(),
     l = (0,
     p.useId)(),
     [d,
     c] = (0,
     p.useState)(n || e),
     [h,
     g] = (0,
     p.useState)(o),
     [m,
     f] = (0,
     p.useState)(false),
     [v,
     y] = (0,
     p.useState)(ef(a || o));
     (0,
     p.useEffect)(() => {
       if (a)
        if (i?.(ep))
            g(a);
      
        else if (i?.(ed,
       ea.InProgress)) {
        
            let e = a <= 3 && o > 3,
         t = a > 3 && o <= 3;
        
            !r && (e || t) || g(o);
        
        
      }
        else
            r && i?.(eu,
       ea.InProgress) ? g(undefined) : r && i?.(el,
       ea.InProgress) && g(o);
      
    else
        g(o);
       if (n) {
        
        (i?.(eu,
         ea.InProgress) || i?.(ed) ? r && (f(true),
         c(Z.Neutral),
         y(undefined)) : i?.(el) && (c(e),
         y(ef(o))));
        
    
      } 
    },
     [r,
     n,
     e,
     o,
     a,
     i]);
     let b = d === Z.Promotion && h ? h <= 3 ? es.token.var("colors.black") : es.token.var("colors.green.500") : d === Z.Demotion ? es.token.var("colors.red.500") : es.token.var("colors.text.secondary");
     return (0,
     u.jsxs)($.Flex,
     {
       styles: ec,
       children: [a && r ? (0,
       u.jsx)(V.Span,
       {
         style: {
           color: b 
        },
         children: (0,
         u.jsx)(X,
         {
           start: a,
           end: o,
           duration: 1e3,
           delay: 1900,
           styles: em 
        }) 
      }) : (0,
       u.jsx)(V.Span,
       {
         styles: eh,
         style: {
           color: b 
        },
         children: a || o 
      }),
       v && (0,
       u.jsx)(W.Box,
       {
         styles: eg,
         "data-fade-in": m || undefined,
         children: (0,
         u.jsxs)("svg",
         {
           xmlns: "http://www.w3.org/2000/svg",
           width: "24",
           height: "24",
           fill: "none",
           children: [(0,
           u.jsx)("mask",
           {
             id: s,
             maskUnits: "userSpaceOnUse",
             x: "0",
             y: "0",
             width: "24",
             height: "24",
             "mask-type": "alpha",
             children: (0,
             u.jsx)("path",
             {
               fillRule: "evenodd",
               d: "M0 19.029V4.912L4.912 0H19.03L24 4.97v14L18.971 24h-14L0 19.029z",
               fill: "#d9d9d9" 
            }) 
          }),
           (0,
           u.jsxs)("g",
           {
             mask: `url(#${s})`,
             children: [(0,
             u.jsx)("mask",
             {
               id: l,
               maskUnits: "userSpaceOnUse",
               x: "0",
               y: "0",
               width: "24",
               height: "24",
               "mask-type": "alpha",
               children: (0,
               u.jsx)("rect",
               {
                 width: "24",
                 height: "24",
                 rx: "3",
                 fill: "#eea71f" 
              }) 
            }),
             (0,
             u.jsxs)("g",
             {
               mask: `url(#${l})`,
               children: [(0,
               u.jsx)("path",
               {
                 fill: v,
                 d: "M0 0h24v24H0z" 
              }),
               (0,
               u.jsx)("path",
               {
                 transform: "rotate(45 18.664 -4.924)",
                 fill: "#fff",
                 fillOpacity: ".2",
                 d: "M18.664-4.924h6.519v33.552h-6.519z" 
              }),
               (0,
               u.jsx)("path",
               {
                 transform: "rotate(45 23.725 10.313)",
                 fill: "#fff",
                 fillOpacity: ".2",
                 d: "M23.725 10.313h2.741V30.39h-2.741z" 
              })] 
            })] 
          })] 
        }) 
      })] 
    });
     
  };
  
    function ey(e) {
     let t = e.codePointAt(0);
     return t ? String.fromCodePoint(t) : e.at(0);
     
  }
    e.s(["getFirstCharacter",
   0,
   ey],
   342118);
  
    let {
     DroppingRow: eb,
     MovingRow: ex,
     RaisingRow: ew,
     Ready: ek 
  } = K,
   eA = ei.css.raw({
     alignItems: "center",
     bg: "bg.primary",
     borderRadius: "lg",
     boxShadow: "none",
     flexDirection: "row",
     gap: "3",
     h: "64px",
     justifyContent: "flex-start",
     mb: "0",
     mt: "0",
     px: "4",
     py: "2",
     transition: "background-color var(--leagues-row-raise-drop-duration) ease-in-out, margin var(--leagues-row-movement-duration) ease-in-out var(--leagues-row-raise-drop-duration), box-shadow var(--leagues-row-raise-drop-duration) ease-in-out",
     w: "full",
     "&[data-bottom-margin]": {
       mb: {
         base: "0",
         md: "[100px]" 
      },
       mt: {
         base: "0",
         md: "[50px]" 
      } 
    },
     "&[data-me]": {
       zIndex: "relativeFront" 
    },
     '&[data-row-motion="drop"]': {
       animation: "leaguesRowDrop var(--leagues-row-raise-drop-duration) ease-in-out forwards" 
    },
     '&[data-row-motion="raise"]': {
       animation: "leaguesRowRaise var(--leagues-row-raise-drop-duration) ease-in-out forwards" 
    },
     "&[data-shadow]": {
       boxShadow: {
         base: "elevation.subtle",
         md: "elevation.md" 
      } 
    },
     '&[data-zone="demotion"]': {
       bg: "bg.red.secondary" 
    },
     '&[data-zone="neutral"]': {
       bg: "bg.secondary" 
    },
     '&[data-zone="promotion"]': {
       bg: "bg.green.secondary" 
    } 
  }),
   eD = ei.css.raw({
     alignItems: "center",
     borderRadius: "full",
     color: "white",
     display: "flex",
     flexShrink: 0,
     fontSize: "16px",
     fontWeight: "bold",
     h: "12",
     justifyContent: "center",
     w: "12" 
  }),
   eP = ei.css.raw({
     flexGrow: "1",
     overflow: "hidden",
     textOverflow: "ellipsis",
     whiteSpace: "nowrap" 
  }),
   eN = ei.css.raw({
     color: "text.secondary",
     flexDirection: "row",
     gap: "1" 
  }),
   eS = ({
     activeCohortXp: e,
     avatarColor: t,
     justUnlockedLeagues: r = false,
     leaderboardZone: n = Z.Neutral,
     linearAnimation: a,
     me: o,
     name: i,
     prevLeaderboardZone: s,
     prevRank: l,
     prevXp: d,
     rank: c 
  }) => {
     let {
       stateIsHappening: h 
    } = a || eo,
     [g,
     m] = (0,
     p.useState)(undefined),
     [f,
     v] = (0,
     p.useState)(o ? s || n : Z.Neutral);
     (0,
     p.useEffect)(() => {
       if (o) {
        
        (h?.(ew,
         ea.InProgress) || h?.(ex) ? m("raise") : h?.(eb) && m("drop"));
        
    
      } 
    },
     [o,
     h]);
     (0,
     p.useEffect)(() => {
       if (o && s) {
        
        (h?.(ew,
         ea.InProgress) || h?.(ex) ? v(Z.Neutral) : h?.(eb) && v(n));
        
    
      } 
    },
     [o,
     n,
     s,
     h]);
     let y = o && d && d !== e,
     b = o && (h?.(ew,
     ea.InProgress) || h?.(ex)),
     x = r && o && (h?.(ek) || h?.(ew,
     ea.Starting));
     return (0,
     u.jsxs)($.Flex,
     {
       styles: eA,
       style: Y,
       "data-me": o || undefined,
       "data-zone": function () {
         if (o)
            return f === Z.Promotion ? "promotion" : f === Z.Demotion ? "demotion" : "neutral";
         
      }(),
       "data-shadow": b || undefined,
       "data-row-motion": g,
       "data-bottom-margin": x || undefined,
       children: [(0,
       u.jsx)(ev,
       {
         me: o,
         rank: c,
         prevRank: l,
         leaderboardZone: n,
         prevLeaderboardZone: s,
         linearAnimation: a 
      }),
       (0,
       u.jsx)($.Flex,
       {
         "aria-hidden": true,
         styles: eD,
         style: {
           backgroundColor: t 
        },
         children: ey(i) ?? "" 
      }),
       (0,
       u.jsx)(V.Span,
       {
         styles: eP,
         children: i 
      }),
       (0,
       u.jsxs)($.Flex,
       {
         styles: eN,
         children: [y ? (0,
         u.jsx)(X,
         {
           start: d,
           end: e,
           duration: 1e3,
           delay: 1900 
        }) : (0,
         u.jsx)(V.Span,
         {
           children: e 
        }),
         (0,
         u.jsx)(q.FormattedMessage,
         {
           defaultMessage: "XP",
           id: "QygY6O" 
        })] 
      })] 
    });
     
  };
  
    var eR = e.i(807684);
  
    let eC = ei.css.raw({
     position: "relative",
     "&[data-fade-end]::after": {
       display: "block" 
    },
     "&[data-fade-start]::before": {
       display: "block" 
    },
     _after: {
       backgroundImage: "linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, {colors.bg.primary} 100%)",
       content: '""',
       display: "none",
       height: "full",
       pointerEvents: "none",
       position: "absolute",
       right: "0",
       top: "0",
       width: "74px",
       zIndex: "relativeFront" 
    },
     _before: {
       backgroundImage: "linear-gradient(270deg, rgba(255, 255, 255, 0) 0%, {colors.bg.primary} 100%)",
       content: '""',
       display: "none",
       height: "full",
       left: "0",
       pointerEvents: "none",
       position: "absolute",
       top: "0",
       width: "74px",
       zIndex: "relativeFront" 
    } 
  }),
   eE = ei.css.raw({
     position: "relative",
     "&[data-fade-end]::after": {
       display: "block" 
    },
     "&[data-fade-start]::before": {
       display: "block" 
    },
     _after: {
       backgroundImage: "linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, {colors.bg.primary} 100%)",
       bottom: "0",
       content: '""',
       display: "none",
       height: "74px",
       left: "0",
       pointerEvents: "none",
       position: "absolute",
       width: "full",
       zIndex: "relativeFront" 
    },
     _before: {
       backgroundImage: "linear-gradient(0deg, rgba(255, 255, 255, 0) 0%, {colors.bg.primary} 100%)",
       content: '""',
       display: "none",
       height: "74px",
       left: "0",
       pointerEvents: "none",
       position: "absolute",
       top: "0",
       width: "full",
       zIndex: "relativeFront" 
    } 
  }),
   ej = {
     horizontal: {
       elevated: ei.css.raw(eC,
       {
         _after: {
           backgroundImage: "linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, {colors.bg.elevated} 100%)" 
        },
         _before: {
           backgroundImage: "linear-gradient(270deg, rgba(255, 255, 255, 0) 0%, {colors.bg.elevated} 100%)" 
        } 
      }),
       primary: eC 
    },
     vertical: {
       elevated: ei.css.raw(eE,
       {
         _after: {
           backgroundImage: "linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, {colors.bg.elevated} 100%)" 
        },
         _before: {
           backgroundImage: "linear-gradient(0deg, rgba(255, 255, 255, 0) 0%, {colors.bg.elevated} 100%)" 
        } 
      }),
       primary: eE 
    } 
  },
   eF = ({
     keepHidden: e = false,
     orientation: t,
     ref: r,
     surface: n = "primary" 
  }) => {
     let [a,
     o] = (0,
     p.useState)(true),
     [i,
     s] = (0,
     p.useState)(true);
     (0,
     p.useEffect)(() => {
       let e = r.current;
       if (!e)
        return;
       let n = () => {
         let r = "vertical" === t ? e.scrollTop > 0 : e.scrollLeft > 0,
         n = "vertical" === t ? e.scrollTop + e.clientHeight < e.scrollHeight : e.scrollLeft + e.clientWidth < e.scrollWidth;
         o(r);
         s(n);
         
      };
       n();
       e.addEventListener("scroll",
       n);
       let a = new ResizeObserver(n);
       a.observe(e);
       return () => {
         e.removeEventListener("scroll",
         n);
         a.disconnect();
         
      };
       
    },
     [t,
     r]);
     return {
       fadeProps: {
         "data-fade-end": !e && i ? "" : undefined,
         "data-fade-start": !e && a ? "" : undefined 
      },
       fadeStyles: ej[t][n] 
    };
     
  };
  
    e.s(["useScrollFadeIndicators",
   0,
   eF],
   890414);
  
    var eT = e.i(655870);
  
    let eI = "80px";
  
    function eB(e) {
     return null === e ? "100%" : `min(100%, ${e})`;
     
  }
    let {
     DroppingRow: eO,
     Finished: eH,
     MovingRow: eM,
     RaisingRow: ez,
     Ready: eL 
  } = K,
   e_ = ei.css.raw({
     display: "flex",
     flexDirection: "column",
     maxH: "100%",
     maxW: "100%",
     overflow: "hidden",
     position: "relative",
     w: "full" 
  }),
   eW = ei.css.raw({
     alignItems: "center",
     justifyContent: "center",
     minH: "44px",
     w: "full" 
  }),
   e$ = ei.css.raw({
     alignItems: "center",
     gap: "6",
     justifyContent: "center",
     minH: "44px",
     w: "full",
     '&[data-zone="demotion"]': {
       color: "text.danger.primary" 
    },
     '&[data-zone="promotion"]': {
       color: "text.success.primary" 
    } 
  }),
   eU = ei.css.raw({
     fontWeight: "600",
     textAlign: "center" 
  }),
   eq = ei.css.raw({
     color: "text.tertiary",
     textAlign: "center" 
  }),
   eV = (0,
   ei.css)({
     scrollbarWidth: "none",
     "&::-webkit-scrollbar": {
       display: "none",
       width: "0" 
    } 
  }),
   eX = ei.css.raw({
     maxW: {
       base: "[var(--leagues-max-row-width-base)]",
       sm: "[var(--leagues-max-row-width-sm, var(--leagues-max-row-width-base))]",
       md: "[var(--leagues-max-row-width-md, var(--leagues-max-row-width-sm, var(--leagues-max-row-width-base)))]",
       lg: "[var(--leagues-max-row-width-lg, var(--leagues-max-row-width-md, var(--leagues-max-row-width-sm, var(--leagues-max-row-width-base))))]",
       xl: "[var(--leagues-max-row-width-xl, var(--leagues-max-row-width-lg, var(--leagues-max-row-width-md, var(--leagues-max-row-width-sm, var(--leagues-max-row-width-base)))))]",
       "2xl": "[var(--leagues-max-row-width-2xl, var(--leagues-max-row-width-xl, var(--leagues-max-row-width-lg, var(--leagues-max-row-width-md, var(--leagues-max-row-width-sm, var(--leagues-max-row-width-base))))))]" 
    },
     w: "full",
     "&[data-me]": {
       zIndex: "relativeFront" 
    } 
  }),
   eY = ei.css.raw({
     h: {
       base: "[var(--leagues-leaderboard-height-base)]",
       sm: "[var(--leagues-leaderboard-height-sm, var(--leagues-leaderboard-height-base))]",
       md: "[var(--leagues-leaderboard-height-md, var(--leagues-leaderboard-height-sm, var(--leagues-leaderboard-height-base)))]",
       lg: "[var(--leagues-leaderboard-height-lg, var(--leagues-leaderboard-height-md, var(--leagues-leaderboard-height-sm, var(--leagues-leaderboard-height-base))))]",
       xl: "[var(--leagues-leaderboard-height-xl, var(--leagues-leaderboard-height-lg, var(--leagues-leaderboard-height-md, var(--leagues-leaderboard-height-sm, var(--leagues-leaderboard-height-base)))))]",
       "2xl": "[var(--leagues-leaderboard-height-2xl, var(--leagues-leaderboard-height-xl, var(--leagues-leaderboard-height-lg, var(--leagues-leaderboard-height-md, var(--leagues-leaderboard-height-sm, var(--leagues-leaderboard-height-base))))))]" 
    } 
  });
  
    e.s(["Leaderboard",
   0,
   ({
     competitors: e,
     firstRankToDropBack: t,
     hideScrollbar: r = false,
     justUnlockedLeagues: n = false,
     lastRankToAdvance: a,
     leaderboardHeight: o = `calc(${eI} * 5)`,
     maxPlayers: i,
     maxRowWidth: s = {
       base: "328px",
       lg: "516px" 
    },
     onAnimationFinished: l,
     onRowMovementStarted: d 
  }) => {
     let c = (0,
     L.useIntl)(),
     h = (0,
     eT.useHasMounted)(),
     g = (0,
     p.useRef)(null),
     m = (0,
     p.useRef)(null),
     f = (0,
     p.useRef)(false),
     v = (0,
     p.useMemo)(() => n ? e.map(t => t.me ? {
       ...t,
       prevRank: e.length + 1 
    } : t) : e,
     [e,
     n]),
     y = v.find(e => e.me),
     b = function (e,
     t) {
       let [r,
       n] = (0,
       p.useState)(t),
       [a,
       o] = (0,
       p.useState)("Starting"),
       [i,
       s] = (0,
       p.useState)([t]),
       l = (0,
       p.useCallback)(function () {
         let {
           next: t 
        } = e[r];
         if (undefined !== t) {
          
            (n(t),
           s(e => [...e,
           t]));
          
        
        } o("Starting");
         
      },
       [e,
       r]);
       (0,
       p.useEffect)(() => {
         let t;
         "Starting" === a ? e[r].delay ? t = setTimeout(() => {
           o("InProgress");
           
        },
         e[r].delay) : o("InProgress") : "InProgress" === a && e[r].next && (e[r].duration ? t = setTimeout(() => {
           l();
           
        },
         e[r].duration) : e[r].listenersToGoNext?.length || l());
         return () => clearTimeout(t);
         
      },
       [r,
       a,
       e,
       l]);
       return {
         animationState: r,
         fireEvent: function (t) {
           if (e[r]?.listenersToGoNext?.some(({
             eventName: e 
          }) => t === e)) {
            
                l();
            
            
          } 
        },
         hasStateHappened: function (e,
         t) {
           return t ? i.includes(e) && (r !== e || t === a) : i.includes(e);
           
        },
         stateIsHappening: function (e,
         t) {
           return t ? r === e && t === a : r === e;
           
        } 
      };
       
    }(en,
     eL),
     {
       fireEvent: x,
       hasStateHappened: w,
       stateIsHappening: k 
    } = b,
     {
       fadeProps: A,
       fadeStyles: D 
    } = eF({
       keepHidden: !!y.prevRank && !w(eH),
       orientation: "vertical",
       ref: g 
    });
     (0,
     p.useEffect)(() => {
       if (!f.current && k(eM) && d) {
        
            (f.current = true,
         d());
        
        
      } 
    },
     [d,
     k]);
     (0,
     p.useEffect)(() => {
       if (h) {
        
            (function () {
           if (g.current) {
            
                let e = g.current,
             t = m.current;
            
                if (e && t) {
              
                    let r = t.offsetTop - e.clientHeight / 2 + t.clientHeight / 2;
              
                    e.scrollTop = r;
              
                
            }
            
          } 
        })();
        
        
      } 
    },
     [h]);
     (0,
     p.useEffect)(() => {
       if (y.prevRank) {
        
            x(G.Start);
        
        
      } 
    },
     [y,
     x]);
     (0,
     p.useEffect)(() => {
       let e = null,
       t = g.current,
       r = m.current,
       n = k(eM);
       if (t && r && n) {
        
            let t = () => {
           r?.scrollIntoView({
             block: (0,
             eR.isIosWeb)() || (0,
             eR.isSafariDesktop)() ? "center" : "nearest" 
          });
           if (n) {
            
                (e = requestAnimationFrame(t));
            
            
          } 
        };
        
            e = requestAnimationFrame(t);
        
        
      } return () => {
         if (e) {
          
            cancelAnimationFrame(e);
          
        
        } 
      };
       
    },
     [k]);
     (0,
     p.useEffect)(() => {
       if (w(eH,
       ea.InProgress) && l) {
        
            l();
        
        
      } 
    },
     [w,
     l]);
     let P = function () {
       let r = v.find(e => e.me),
       n = r.prevRank && r.prevRank > r.rank,
       o = r.prevRank && r.prevRank < r.rank;
       function s(e) {
         return !!r.prevRank && !!(n && e.rank <= r.prevRank && e.rank > r.rank || o && e.rank >= r.prevRank && e.rank < r.rank);
         
      } function l(e) {
         return k(eL) || k(ez,
         ea.Starting) ? e.prevRank || e.rank : (k(ez,
         ea.InProgress) || k(eM)) && !e.me && e.prevRank ? e.prevRank : e.rank;
         
      } var d = v.map(e => !e.me && r.prevRank && (k(eL) || k(ez) || k(eM)) ? n && s(e) ? {
         ...e,
         prevRank: e.rank - 1 
      } : o && s(e) ? {
         ...e,
         prevRank: e.rank + 1 
      } : e : e).sort((e,
       t) => l(e) - l(t)).map(e => {
         let r,
         i = Z.Neutral;
         e.rank <= a ? i = Z.Promotion : e.rank >= t && (i = Z.Demotion);
         (e.me && e.prevRank || n && s(e) || o && s(e)) && (r = Z.Neutral,
         e.prevRank && e.prevRank <= a ? r = Z.Promotion : e.prevRank && e.prevRank >= t && (r = Z.Demotion));
         return {
           ...e,
           leaderboardZone: i,
           prevLeaderboardZone: r 
        };
         
      });
       function u(e) {
         return w(eO) ? e.leaderboardZone : e.prevLeaderboardZone || e.leaderboardZone;
         
      } let p = d.filter(e => u(e) === Z.Promotion).length,
       h = d.filter(e => u(e) === Z.Demotion).length;
       p && d.splice(p,
       0,
       {
         arrowDirection: "up",
         labelType: "promotion",
         text: c.formatMessage({
           defaultMessage: "Advancing to next league",
           id: "E/YfFf" 
        }) 
      });
       h && d.splice(-h,
       0,
       {
         arrowDirection: "down",
         labelType: "demotion",
         text: c.formatMessage({
           defaultMessage: "Returning to previous league",
           id: "imlJek" 
        }) 
      });
       e.length < i && d.push({
         labelType: "more-coming",
         text: c.formatMessage({
           defaultMessage: "More players on their way...",
           id: "NAwrdN" 
        }) 
      });
       return d;
       
    }(),
     N = function (e) {
       if ("string" == typeof e)
            return {
         "--leagues-max-row-width-2xl": e,
         "--leagues-max-row-width-base": e,
         "--leagues-max-row-width-lg": e,
         "--leagues-max-row-width-md": e,
         "--leagues-max-row-width-sm": e,
         "--leagues-max-row-width-xl": e 
      };
       let t = e.base ?? "100%",
       r = e.sm ?? t,
       n = e.md ?? r,
       a = e.lg ?? n,
       o = e.xl ?? a;
       return {
         "--leagues-max-row-width-2xl": e["2xl"] ?? o,
         "--leagues-max-row-width-base": t,
         "--leagues-max-row-width-lg": a,
         "--leagues-max-row-width-md": n,
         "--leagues-max-row-width-sm": r,
         "--leagues-max-row-width-xl": o 
      };
       
    }("string" == typeof s ? eB(s) : {
       ...s.base ? {
         base: eB(s.base) 
      } : {
        
      },
       ...s.sm ? {
         sm: eB(s.sm) 
      } : {
        
      },
       ...s.md ? {
         md: eB(s.md) 
      } : {
        
      },
       ...s.lg ? {
         lg: eB(s.lg) 
      } : {
        
      },
       ...s.xl ? {
         xl: eB(s.xl) 
      } : {
        
      },
       ...s["2xl"] ? {
         "2xl": eB(s["2xl"]) 
      } : {
        
      } 
    }),
     S = function (e) {
       let t = e => "number" == typeof e ? `${e}px` : e;
       if ("string" == typeof e || "number" == typeof e) {
        
            let r = t(e);
        
            return {
           "--leagues-leaderboard-height-2xl": r,
           "--leagues-leaderboard-height-base": r,
           "--leagues-leaderboard-height-lg": r,
           "--leagues-leaderboard-height-md": r,
           "--leagues-leaderboard-height-sm": r,
           "--leagues-leaderboard-height-xl": r 
        };
        
        
      } let r = t(e.base ?? `calc(${eI} * 5)`),
       n = t(e.sm ?? r),
       a = t(e.md ?? n),
       o = t(e.lg ?? a),
       i = t(e.xl ?? o);
       return {
         "--leagues-leaderboard-height-2xl": t(e["2xl"] ?? i),
         "--leagues-leaderboard-height-base": r,
         "--leagues-leaderboard-height-lg": o,
         "--leagues-leaderboard-height-md": a,
         "--leagues-leaderboard-height-sm": n,
         "--leagues-leaderboard-height-xl": i 
      };
       
    }(o);
     return (0,
     u.jsx)(W.Box,
     {
       ref: e => {
         g.current = e?.children?.[0] ?? null;
         
      },
       styles: ei.css.raw(e_,
       D,
       eY),
       style: S,
       ...A,
       children: (0,
       u.jsx)(z,
       {
         typeName: "ul",
         duration: 1e3,
         delay: 700,
         className: r ? eV : undefined,
         style: {
           alignItems: "center",
           backgroundColor: es.token.var("colors.bg.primary"),
           display: "flex",
           flexDirection: "column",
           gap: es.token.var("spacing.3"),
           justifyContent: "start",
           maxHeight: "100%",
           overflowY: "auto",
           padding: es.token.var("spacing.4"),
           position: "relative",
           width: "100%" 
        },
         children: P.map(e => "labelType" in e ? "more-coming" === e.labelType ? (0,
         u.jsx)($.Flex,
         {
           styles: eW,
           children: (0,
           u.jsx)(_.P,
           {
             styles: eq,
             children: e.text 
          }) 
        },
         `zone-label-${e.labelType}`) : (0,
         u.jsxs)($.Flex,
         {
           styles: e$,
           "data-zone": e.labelType,
           children: [(0,
           u.jsx)(U.ArrowIcon,
           {
             direction: e.arrowDirection 
          }),
           (0,
           u.jsx)(_.P,
           {
             styles: eU,
             children: e.text 
          }),
           (0,
           u.jsx)(U.ArrowIcon,
           {
             direction: e.arrowDirection 
          })] 
        },
         `zone-label-${e.labelType}`) : (0,
         u.jsx)(W.Box,
         {
           styles: eX,
           style: N,
           "data-me": e.me || undefined,
           id: e.me ? "leagues-my-row" : undefined,
           children: (0,
           u.jsx)(W.Box,
           {
             ref: t => {
               if (e.me) {
                
                            (m.current = t);
                
                        
              } 
            },
             children: (0,
             u.jsx)(eS,
             {
               ...e,
               justUnlockedLeagues: n,
               linearAnimation: b 
            }) 
          }) 
        },
         e.uuid)) 
      }) 
    });
     
  },
   "ROW_HEIGHT",
   0,
   eI],
   265454);
  
    var eZ = e.i(425594),
   eG = e.i(511452),
   eK = e.i(611290);
  
    let eJ = async () => {
     try {
      
        let e = await (0,
       eK.postData)(eG.viewedLeaguesPreviousWeekResults,
       {
         headers: {
           Accept: "application/json" 
        } 
      });
      
        if (!e.ok) {
        
            let t = await e.text();
        
            eZ.captureException(`Error updating /viewed_endstate: [${e.status}] ${t}`);
        
        
      }
    
    }
    catch (e) {
      
        eZ.captureException(`Error updating /viewed_endstate: ${e}`);
      
    
    } 
  };
  
    e.s(["postViewedLeaguesPreviousWeekResults",
   0,
   eJ],
   662055);
  
    let eQ = async () => {
     try {
      
        let e = await (0,
       eK.postData)(eG.viewedWelcomeToLeaguesApiUrl,
       {
         headers: {
           Accept: "application/json" 
        } 
      });
      
        if (!e.ok) {
        
            let t = await e.text();
        
            eZ.captureException(`Error updating user's welcome_to_leagues_dismissed flag: [${e.status}] ${t}`);
        
        
      }
    
    }
    catch (e) {
      
        eZ.captureException(`Error updating user's welcome_to_leagues_dismissed flag: ${e}`);
      
    
    } 
  };
  
    e.s(["postViewedWelcomeToLeagues",
   0,
   eQ],
   599196);
  

};

