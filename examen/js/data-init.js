/* Data registry. Every data file calls these helpers. */
const CH = [], QS = [], OPEN = [], CARDS = [], VF = [], PAIRS = [], SORTS = [];
/* Chapter: {id, n, col, fr:{t,s}, ru:{t,s}, sec:{fr:[[h,html]],ru:[[h,html]]}, key:{fr:[],ru:[]}} */
function C(o) { CH.push(o); }
/* QCM: a = index (one answer) or array of indexes ("plusieurs réponses possibles").
   fr/ru = [question, [options], explanation]; td = question from the TD sheets */
function Q(c, a, fr, ru, td) { QS.push({ c, a, fr, ru, td: !!td }); }
/* Open question: fr/ru = [question, model answer (html), [key points to check]] */
function O(c, fr, ru, td) { OPEN.push({ c, fr, ru, td: !!td }); }
/* Flashcard */
function K(c, tf, df, tr, dr) { CARDS.push({ c, fr: [tf, df], ru: [tr, dr] }); }
/* True / false statement */
function V(c, fr, ru, ok) { VF.push({ c, fr, ru, ok: !!ok }); }
/* Matching set: items [[frTerm, frDef, ruTerm, ruDef]] */
function P(c, fr, ru, items) { PAIRS.push({ c, fr, ru, items }); }
/* Sorting set: bins {fr:[],ru:[]}, items [[fr, ru, binIndex]] */
function T(c, fr, ru, bins, items) { SORTS.push({ c, fr, ru, bins, items }); }
