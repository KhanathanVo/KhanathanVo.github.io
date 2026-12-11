/* NOT USED ON THE SITE - saved for later (Khanh, December 2026).
   The death animation leaning 15 deg to the RIGHT, with the knockback hop also going right so it
   matches the lean. The site uses the left-leaning version (lean -15, hop to the left, away from
   the runner, who comes in from the right).
   To switch: in _includes/footer/project-image-interactions.html, replace the X and LEAN lines of
   DEATH with the two below (everything else in DEATH stays the same). Previews of both versions:
   pobs-lean-right-v2.gif and skin-lean-right-v2.gif in the project's ui-previews/round15 folder. */
var DEATH_RIGHT_TRACKS = {
  X: [[0, 0, 'linear'], [500, 0, 'ease-out'], [1000, 0.18, 'linear'], [1300, 0.18]],
  LEAN: [[0, 0, 'linear'], [270, 0, 'ease-in'], [1000, 15, 'linear'], [1300, 15]]
};
