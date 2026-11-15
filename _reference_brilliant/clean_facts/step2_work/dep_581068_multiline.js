// Chunk: 0vv1eopc-_jyg.js
// Module IDs: 581068, 929508
const moduleFactory = e => {
  
    "use strict";
  
    var t = e.i(575149);
  
    function r(e) {
     if (!e || "string" != typeof e)
        return false;
     let t = e.trim();
     if (t.startsWith("/"))
        return !t.startsWith("//");
     try {
      
        let e = new URL(t),
       r = "http:" === e.protocol || "https:" === e.protocol,
       n = "brilliant.org" === e.hostname || e.hostname.endsWith(".brilliant.org");
      
        return r && n;
      
    
    }
    catch {
      
        return false;
      
    
    } 
  }
    function n(e,
   t = {
    
  }) {
     let r,
     a = "https://brilliant.org";
     if ("string" == typeof e) {
      
        if (!e.startsWith("/"))
            throw Error("URL must be relative");
      
        r = new URL(`${a}${e}`);
      
    
    }
    else {
      
        let t = e.toString();
      
        if (t.startsWith("/"))
            r = new URL(`${a}${t}`);
      
        else {
        
            let e = new URL(t);
        
            r = new URL(`${a}${e.pathname}${e.search}`);
        
        
      }
    
    } let s = new URLSearchParams(r.search);
     Object.entries(t).forEach(([e,
     t]) => {
       if (s.has(e)) {
        
        s.delete(e);
        
    
      } if (null != t) {
        
        (Array.isArray(t) ? t.forEach(t => s.append(e,
         String(t))) : s.set(e,
         String(t)));
        
    
      } 
    });
     r.search = s.toString();
     return r.pathname + r.search + r.hash;
     
  }
    e.s(["isSafeInternalRedirect",
   0,
   r],
   929508);
  
    let a = e => e.pathname + e.search;
  
    function s(e,
   t) {
     if (!e.startsWith("/"))
        return e;
     try {
      
        let r = new URL("https://classic.brilliant.org").origin,
       n = new URL(t).origin,
       a = new URL(t).hostname;
      
        if (r !== n && ("localhost" === a || "127.0.0.1" === a))
            return new URL(e,
       t).toString();
      
    
    }
    catch {
       
    } return e;
     
  }
    function o(e,
   t) {
     let n;
     if (!r(e))
        return t ?? null;
     let s = e.trim();
     n = s.startsWith("/") ? new URL(s,
     "https://brilliant.org/graphql") : new URL(s);
     try {
      
        return a(n);
      
    
    }
    catch {
      
        return t ?? null;
      
    
    } 
  }
    let i = ["",
   "/login",
   "/signup"];
  
    function l(e,
   t) {
     let r = (e ? o(e) : null) ?? o(t);
     if (!r)
        return null;
     let n = r.split("?")[0].replace(/\/+$/,
     "");
     return i.includes(n) ? null : r;
     
  }
    let c = e => new URLSearchParams((0,
   t.stringify)(e));
  
    e.s(["buildOneTapLoginUri",
   0,
   function ({
     authType: e,
     baseUrl: t,
     currentPath: r,
     extraParams: n = {
      
    },
     nextUrl: a 
  }) {
     let i = "login" === e ? l(a,
     r) : (a ? o(a) : null) || r,
     c = new URL("/account/google_one_tap_login/",
     t);
     i && c.searchParams.append("next",
     s(i,
     t));
     Object.keys(n).forEach(e => {
       c.searchParams.append(e,
       n[e]);
       
    });
     return c.toString();
     
  },
   "buildSafeInternalRedirectUrl",
   0,
   o,
   "buildSocialAuthNextUrl",
   0,
   s,
   "convertQueryToSearchParams",
   0,
   c,
   "deleteSearchParam",
   0,
   (e,
   t) => {
     let r = c(e);
     r.delete(t);
     return r.toString();
     
  },
   "getSafeNextInternalRedirectUrl",
   0,
   function (e) {
     let t = e?.get("next");
     return "string" == typeof t ? o(t) : null;
     
  },
   "getUrlPathWithQuery",
   0,
   a,
   "maybeAppendFromLLP",
   0,
   ({
     baseUrl: e,
     learningPathSlug: t 
  }) => n(e,
   {
     from_llp: t 
  }),
   "normalizeParam",
   0,
   function (e) {
     return "string" == typeof e ? e : Array.isArray(e) ? e[0] : null;
     
  },
   "resolveRequestedNext",
   0,
   l,
   "soleParam",
   0,
   function (e) {
     return "string" == typeof e ? e : null;
     
  },
   "updateQueryParams",
   0,
   n],
   581068);
  

};

