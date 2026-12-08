
(()=>{
  const live=location.protocol==='https:'&&location.hostname==='rotzbube.github.io'&&(location.pathname==='/speedflip-lab/'||location.pathname==='/speedflip-lab/index.html');
  if(!live)return;
  // Respect an existing explicit refusal if the previous opt-in version was used.
  try{if(localStorage.getItem('speedflip-lab-analytics-consent-v1')==='deny')return}catch(e){}
  const beacon=document.createElement('script');
  beacon.type='module';
  beacon.src='https://static.cloudflareinsights.com/beacon.min.js';
  beacon.setAttribute('data-cf-beacon',JSON.stringify({token:'e4dda2450a054473b7f7b2d68a79f566'}));
  document.body.appendChild(beacon);
})();
