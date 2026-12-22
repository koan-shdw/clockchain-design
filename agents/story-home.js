/* Homepage timeline animation: the storyboard (scene: agents/scene-home.js, player: agents/player.js in plain mode).
   Problem, then fix: four systems, each with its own clock, and one thing happens on each. Which came first? Their clocks
   get it wrong. Then one line they all fall in beside, and the same four things land on it in their true order.
   The captions are Jeff's lines, word for word (12-15 feedback). Each part lights up at its own second (at). */
window.CC_HOME_STORY = {
  chapters: [],
  steps: [
    { id: 'clocks',   ch: -1, dur: 6.2, lines: [''] },   /* four systems arrive on Jeff's words, each running its own way, and one thing happens on each; one clock turns red */
    { id: 'question', ch: -1, dur: 3.7, lines: [''] },   /* which came first? By their own clocks the order comes out wrong */
    { id: 'line',     ch: -1, dur: 7.2, lines: [''] },   /* the Clockchain line comes through the middle, says what it is, everyone falls in beside it, and the four land on it in order and are sealed */
    { id: 'log',      ch: -1, dur: 4.6, lines: [''] },   /* the camera lets go and follows the line to the present; every system logs onto it */
    { id: 'world',    ch: -1, dur: 5.4, lines: [''] },   /* the camera swings in behind the line, more systems join, by name, and all of them log */
    { id: 'end',      ch: -1, dur: 4.2, lines: [''] },   /* the whole record, still running */
    { id: 'logo',     ch: -1, dur: 6.3, lines: [''] }    /* the camera pushes on, the Clockchain logo comes up over the lines; then the lines leave one by one, the logo with the last, and it loops */
  ],
  captions: [
    { parts: [
      { at: 0.3, text: 'Every financial transaction,' },
      { at: 1.3, text: 'legal agreement,' },
      { at: 2.3, text: 'AI interaction,' },
      { at: 3.3, text: 'and autonomous decision depends on time,' },
      { at: 5.0, text: 'yet the internet runs on clocks nobody can verify.' } ] },
    { parts: [
      { at: 9.95, text: 'Clockchain is a decentralized,' },
      { at: 12.4, text: 'cryptographically verifiable time standard,' },
      { at: 15.3, text: 'anchored to an immutable ledger every second.' } ] },
    { big: true, parts: [
      { at: 27.2, text: 'Clockchain:' },
      { at: 27.7, text: 'The verifiable time layer', em: true },
      { at: 28.4, text: 'for the digital world.' } ] }
  ],
  stillAt: 16.6   /* the moment shown to visitors who have turned motion off: the clocks agree, and the four events are in order on the line, sealed */
};
