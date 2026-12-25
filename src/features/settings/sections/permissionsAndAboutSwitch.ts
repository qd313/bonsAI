/**
 * Title: The switch for the Permissions and About sections inside Settings
 *
 * Purpose: One constant. While it is false, Settings has its eight sections as before, and Permissions and
 * About stay tabs of their own. While it is true, Settings also draws a "Permissions" and an "About" section
 * (plan 117: fewer tabs).
 *
 * Used for: settingsTabFolds.ts, which lists the two sections only while this is true. Everything else (the
 * tab, the D-pad chain, the Open all button, Search's section ids) follows that list.
 *
 * Solves: The two sections can be wired and tested before they are filled, without an empty line showing on
 * anyone's Deck. A file of its own, so a test can turn it on by standing this module in.
 *
 * Does not: Take the old Permissions or About tabs away.
 */
export const PERMISSIONS_AND_ABOUT_IN_SETTINGS: boolean = false;
