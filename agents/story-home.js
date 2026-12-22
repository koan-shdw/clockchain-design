/* Homepage timeline animation: the storyboard (scene: agents/scene-home.js, player: agents/player.js in plain mode).
   Problem, then fix: systems whose clocks disagree, the question that leaves open, then one line that settles it.
   The captions are Jeff's two lines, word for word (12-15 feedback). Each part lights up at its own second (at). */
window.CC_HOME_STORY = {
  chapters: [],
  steps: [
    { id: 'clocks',   ch: -1, dur: 7.4, lines: [''] },   /* four timelines, all heading the same way, skewed and crossing; one clock is badly out */
    { id: 'question', ch: -1, dur: 4.8, lines: [''] },   /* a payment and an agreement: which came first? */
    { id: 'line',     ch: -1, dur: 4.8, lines: [''] },   /* the Clockchain line arrives and the others fall in beside it; a block closes every second */
    { id: 'log',      ch: -1, dur: 7.8, lines: [''] },   /* every system logs onto it: the order is plain, and the question has its answer */
    { id: 'world',    ch: -1, dur: 5.2, lines: [''] },   /* the camera swings in behind the line, more systems join */
    { id: 'end',      ch: -1, dur: 5.8, lines: [''] },   /* the whole record, still running */
    { id: 'logo',     ch: -1, dur: 5.8, lines: [''] }    /* it all draws in and becomes the Clockchain logo: "Time, verified." */
  ],
  captions: [
    { parts: [
      { at: 0.3, text: 'Every financial transaction,' },
      { at: 1.3, text: 'legal agreement,' },
      { at: 2.2, text: 'AI interaction,' },
      { at: 3.1, text: 'and autonomous decision depends on time,' },
      { at: 4.9, text: 'yet the internet runs on clocks nobody can verify.' } ] },
    { parts: [
      { at: 12.3, text: 'Clockchain is a decentralized,' },
      { at: 13.6, text: 'cryptographically verifiable time standard,' },
      { at: 15.3, text: 'anchored to an immutable ledger every second.' } ] },
    { big: true, parts: [
      { at: 30.1, text: 'Clockchain:' },
      { at: 30.6, text: 'The verifiable time layer', em: true },
      { at: 31.3, text: 'for the digital world.' } ] }
  ],
  stillAt: 24.45   /* the moment shown to visitors who have turned motion off: four events, in order, on one line */
};
