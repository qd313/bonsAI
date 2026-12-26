/**
 * Title: The long Portal 2 answer the Deck showed a stray line break in
 * Purpose: The words the stand-in AI sent for the Deck check of 2026-12-24 (plan114-B7-LW-WORD-2.json),
 *   where a part of the answer ended after the first sentence of the third paragraph.
 * Used for: the tests that pin the cut to paragraph breaks (splitResponseIntoChunks).
 * Does not: stand for any real model's answer beyond its shape: six paragraphs, none of them long.
 */
export const PORTAL_FUNNEL_PARAGRAPHS = [
  "The Excursion Funnel is a blue tractor beam that carries you and loose objects along in a straight line. Step into it and you float, and you can steer a little towards the edges to drop onto a ledge. Put a portal in its path and the beam comes out of the other portal, so you can send it wherever a flat white wall allows.",
  "Reverse the funnel with the chamber button and it turns orange and pushes the other way. That is often the whole trick of a puzzle. Get on while it is blue, ride across, then flip it and ride back with the cube you left behind on the far side of the room.",
  "Timing matters less than placement. Look for a white surface facing the gap you cannot cross, place one portal there and the other where the beam already hits, and wait a moment before stepping in so you can see where it ends.",
  "A Hard Light Bridge is a solid sheet of light you can walk on. It also passes through portals, so it can become a floor, a ramp or a shield against turrets depending on where you put the far end of it.",
  "Repulsion Gel is the blue paint. It bounces you and cubes higher the further you fall onto it. Propulsion Gel is the orange paint, which makes you run very fast, so use it for long jumps out of a portal or off a lip.",
  "A Thermal Discouragement Beam is a laser. Redirect it with a Redirection Cube into a receptacle to power lifts and doors. Keep turrets in mind, because the same beam will burn them, and it will push you back if you walk into it for long.",
];

export const PORTAL_FUNNEL_ANSWER = PORTAL_FUNNEL_PARAGRAPHS.join("\n\n");
