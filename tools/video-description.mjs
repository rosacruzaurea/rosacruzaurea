// Only the repeated institutional tail is removed; substantive links/text are preserved.
export function cleanVideoDescription(value){
 const text=String(value??'');
 const markers=[...text.matchAll(/^[\t \u00a0]*Mais informa(?:ções|coes)[\t \u00a0]*:[\t \u00a0]*\r?$/gim)];
 const at=markers.at(-1)?.index;
 if(at===undefined)return text;
 const tail=text.slice(at);
 const site=/^\s*Site:\s*https?:\/\/(?:www\.)?rosacruzaurea\.org\.br(?:\/|\s|$)/im;
 const social=/^\s*(?:Facebook|Instagram|TikTok)\s*:/im;
 return site.test(tail)&&social.test(tail)?text.slice(0,at).trimEnd():text;
}
