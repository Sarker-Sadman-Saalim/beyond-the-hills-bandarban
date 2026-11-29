/* =============================================================
   EASY-EDIT SETTINGS
   -------------------------------------------------------------
   • Put each speaker's real name in `name` (leave "" to hide).
   • To change a photo, you do NOT need to touch this file —
     just replace the image file in assets/img/sXX/ keeping the
     same filename (see IMAGE_INVENTORY.md for the full list).
   ============================================================= */
window.DECK_CONFIG = {
  title: "Beyond the Hills",
  speakers: {
    1: { name: "", topic: "Geography & Natural Landscape" },
    2: { name: "", topic: "People & Cultural Diversity" },
    3: { name: "", topic: "Tourism & Architectural Heritage" },
    4: { name: "", topic: "Food, History & Stereotypes" }
  },
  /* true  = show "Photo needed" labels on empty photo frames
     false = hide the labels (clean look for the live talk).
     You can also toggle this live with the H key.            */
  showPhotoHints: true,

  /* true  = one click per slide; the slide's photos & text then
           appear by themselves, one after another.
     false = one click per photo/text reveal.
     Toggle live with the A key.                                 */
  autoPlay: true,
  /* milliseconds between automatic reveals                      */
  autoPace: 1150
};
