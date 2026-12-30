// Textures and offline-rendered views of the in-game GT.
window.UG_ART={};
if(typeof Image!=='undefined')for(const [key,uri] of Object.entries({
  tower:'assets/tower.webp',horizon:'assets/horizon.webp',tar:'assets/tar.jpg',copper:'assets/copper.webp'
})){
 const image=new Image();image.src=uri;window.UG_ART[key]=image;
}
