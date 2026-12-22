/* Homepage timeline animation: the storyboard (scene: agents/scene-home.js, player: agents/player.js in plain mode).
   Problem, then fix: systems whose clocks disagree, the question that leaves open, then one line that settles it.
   The captions are Jeff's two lines, word for word (12-15 feedback). Each part lights up at its own second (at). */
window.CC_HOME_STORY = {
  chapters: [],
  steps: [
    { id: 'clocks',   ch: -1, dur: 7.4, lines: [''] },   /* four timelines, all heading the same way, skewed and crossing; one clock is badly out */
    { id: 'question', ch: -1, dur: 4.8, lines: [''] },   /* a payment and an agreement: which came first? Their own clocks get it wrong */
    { id: 'line',     ch: -1, dur: 4.8, lines: [''] },   /* the Clockchain line arrives, the others fall in beside it, and the same two events land on it in their true order */
    { id: 'log',      ch: -1, dur: 5.4, lines: [''] },   /* every system logs onto it, in order */
    { id: 'world',    ch: -1, dur: 5.2, lines: [''] },   /* the camera swings in behind the line, more systems join */
    { id: 'end',      ch: -1, dur: 4.2, lines: [''] },   /* the whole record, still running */
    { id: 'logo',     ch: -1, dur: 6.3, lines: [''] }    /* the camera pushes on, the lines are left, the Clockchain logo comes up over them; then the lines leave one by one, the logo with the last, and it loops */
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
      { at: 27.7, text: 'Clockchain:' },
      { at: 28.2, text: 'The verifiable time layer', em: true },
      { at: 28.9, text: 'for the digital world.' } ] }
  ],
  stillAt: 15.3   /* the moment shown to visitors who have turned motion off: the clocks agree, and the two events are in order on the line */
};
