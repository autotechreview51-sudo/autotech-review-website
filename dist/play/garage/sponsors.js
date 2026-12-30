/* AutoTech Garage — the advertising spots in the city. Edit this file to change who is on them; nothing else needs to change.
   name: up to two short words · line: one short line · bg, fg, accent: colours · logo: optional picture (file or data: link), otherwise the Five Lug mark is drawn.
   share: how often it appears compared with the others. The first entry is the house brand. */
window.ATG_SPONSORS = [
  { name:'AUTOTECH REVIEW', line:'@autotechreview51 on YouTube', bg:'#11141c', fg:'#ffffff', accent:'#ff7a2f', share:2 },
  { name:'AUTOTECH REVIEW', line:'autotechreview.ca', bg:'#ff7a2f', fg:'#11141c', accent:'#ffffff', share:1 },
  { name:'FIVE LUG', line:'Toronto · Service and race prep', bg:'#f1ede4', fg:'#11141c', accent:'#c4520f', share:1, plain:true }
];

// Only a first-party, published recording can appear under the host's name.
// Competition partners are limited to closed-course event cards and results.
window.RUSH_CLUB={hostRun:'', partner:null};
