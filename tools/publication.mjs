// Preview paths are deployment settings, not canonical production identities.
export const previewBase=(process.env.PREVIEW_BASE_URL||'https://rosacruzaurea.github.io/rosacruzaurea').replace(/\/$/,'');
const candidate=new URL(previewBase);
if(candidate.origin!=='https://rosacruzaurea.github.io'||!['/rosacruzaurea','/rosacruzaurea-staging'].includes(candidate.pathname)||candidate.search||candidate.hash)throw Error('Unexpected preview publication URL');
