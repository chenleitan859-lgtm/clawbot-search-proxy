/**                                                                                                                   
   * Clawbot 搜索代理 - Cloudflare Worker                                                                               
   */                                                                                                                   
  export default {                                                                                                      
    async fetch(request) {                                                                                              
      const url = new URL(request.url);                                                                                 
      if (url.pathname === "/health") return new Response("OK");                                                        
                                                                                                                        
      if (url.pathname === "/search") {                                                                                 
        const q = url.searchParams.get("q");                                                                            
        const c = Math.min(parseInt(url.searchParams.get("count") || "8"), 15);                                         
        if (!q) return json({ error: "missing q" }, 400);                                                               
        try {                                                                                                           
          const r = await search(q, c);                                                                                 
          return json({ results: r });                                                                                  
        } catch (e) {                                                                                                   
          return json({ error: e.message }, 500);                                                                       
        }                                                                                                               
      }                                                                                                                 
                                                                                                                        
      if (url.pathname === "/fetch") {                                                                                  
        const u = url.searchParams.get("url");                                                                          
        if (!u) return json({ error: "missing url" }, 400);                                                             
        try {                                                                                                           
          const t = await fetchPage(u);                                                                                 
          return json({ text: t });                                                                                     
        } catch (e) {                                                                                                   
          return json({ error: e.message }, 500);                                                                       
        }                                                                                                               
      }                                                                                                                 
                                                                                                                        
      return new Response("Clawbot Search Proxy");                                                                      
    },                                                                                                                  
  };                                                                                                                    
                                                                                                                        
  async function search(query, count) {                                                                                 
    const u = "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(query);                                       
    const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" } });                                             
    const h = await r.text();                                                                                           
    const blocks = h.split('class="result"');                                                                           
    const out = [];                                                                                                     
    for (var i = 1; i < blocks.length && out.length < count; i++) {                                                     
      var b = blocks[i];                                                                                                
      var ti = b.match(/class="result__a"[^>]*>([\s\S]*?)<\/a>/i);                                                      
      var sn = b.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/i);                                                
      var ln = b.match(/class="result__url"[^>]*>([\s\S]*?)<\/a>/i);                                                    
      var title = ti ? ti[1].replace(/<[^>]+>/g, "").trim() : "";                                                       
      if (title) {                                                                                                      
        out.push({                                                                                                      
          title: title,                                                                                                 
          snippet: sn ? sn[1].replace(/<[^>]+>/g, "").trim() : "",                                                      
          url: ln ? ln[1].replace(/<[^>]+>/g, "").trim() : ""                                                           
        });                                                                                                             
      }                                                                                                                 
    }                                                                                                                   
    return out;                                                                                                         
  }                                                                                                                     
                                                                                                                        
  async function fetchPage(url) {                                                                                       
    var r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, redirect: "follow" });                         
    var h = await r.text();                                                                                             
    return h.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")                                                           
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")                                                                   
      .replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/gi, " ")                                                              
      .replace(/\s+/g, " ").trim().slice(0, 6000);                                                                      
  }                                                                                                                     
                                                                                                                        
  function json(data, status) {                                                                                         
    status = status || 200;                                                                                             
    return new Response(JSON.stringify(data), {                                                                         
      status: status,                                                                                                   
      headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" },               
    });                                                                                                                 
  }
