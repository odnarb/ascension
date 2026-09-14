# Station angle corrections

Created with the built-in imagegen tool. These replacements align the tanning frame and workbench with the map's 2:1 diagonal axes while retaining vertical supports. Original artwork is retained; the live renderer uses the corrected files below. Alpha transparency was verified in the final PNGs.

## Tanning rack

Asset: [tanning-rack-isometric.png](../public/assets/world/tanning-rack-isometric.png).

Viewpoint edit prompt:

Use case: precise-object-edit. Edit target: attached tanning-rack sprite. Correct ONLY the camera angle and object projection for a 2:1 dimetric isometric RPG map. Preserve the same rough oak tanning frame, stretched tan hide, rope lacing, iron pegs, braced feet, realistic high-detail painted materials and upper-left lighting. Re-render it from an elevated orthographic camera with 45-degree azimuth and 26.565-degree elevation. The long top and bottom crossbars MUST run diagonally DOWN and RIGHT on screen at a 1:2 slope (26.565 degrees below horizontal), not nearly horizontal. Vertical posts stay perfectly vertical and parallel. The feet extending perpendicular to the crossbars follow the opposite map axis, DOWN and LEFT at a 1:2 slope. We must see top surfaces and a convincing three-quarter view, with the hide plane foreshortened. No perspective convergence or front-on view. This is a 3D viewpoint correction, NOT a flat image rotation: no leaning posts. Preserve entire object in a square canvas, clean generous margins, bottom ground-contact point at about 94 percent of image height, centered footprint. Genuinely transparent alpha background and subtle contact shadow only. No terrain, text, grid, arrows, people, border or additional objects. Render one corrected sprite.

Final transparency edit prompt:

Use case: background-extraction. Edit target: this corrected isometric tanning rack. Keep the rack's exact geometry, camera angle, orientation, colors, texture, position and size unchanged. Remove the ENTIRE grey-and-white checkerboard from the background, every opening around the hide and ropes, and between the wooden feet. The checkerboard is unwanted baked-in image content, not transparency. Output a PNG with a real RGBA alpha channel: all background pixels must have alpha 0, with clean antialiased alpha on object edges. Do not paint a checkerboard, white, grey or black background. Preserve the rack and a very subtle translucent contact shadow only. No visual changes to the object. Actual transparent background is required.

## Workbench

Asset: [workbench-isometric.png](../public/assets/world/workbench-isometric.png).

Viewpoint edit prompt:

Use case: precise-object-edit. Edit target: attached workbench sprite. Correct ONLY the camera angle and object projection for a 2:1 dimetric isometric RPG map. Preserve this same stout oak armor workbench, plank top, four braced legs, iron fittings, leather panel, small hammer, awl and work materials, realistic high-detail painted textures and upper-left lighting. Re-render the object from an elevated ORTHOGRAPHIC camera with 45-degree azimuth and 26.565-degree elevation. All long edges of the tabletop and parallel long crossbars MUST descend to the RIGHT at exactly a 1:2 slope (26.565 degrees below horizontal); the perpendicular short tabletop edges must descend LEFT at the matching 1:2 slope. Top is a coherent parallelogram aligned with the diamond tiles of a 2:1 RPG map. Both ground axes use equal angular foreshortening. All vertical legs remain perfectly vertical and parallel. No perspective convergence, no nearly horizontal front tabletop edge, no low-angle frontal furniture-product view. This is a 3D viewpoint correction, NOT a flat image rotation. Preserve complete object and all feet in a square canvas with clean generous margins, bottom ground-contact point at about 94 percent of image height, centered footprint. Genuinely transparent alpha background, subtle contact shadow only. No terrain tile, text, grid, arrows, people, border or new props. Render one corrected sprite.

Transparency correction prompt (required a further pass):

Use case: background-extraction. Edit target: this corrected isometric workbench. Keep the workbench's exact geometry, camera angle, orientation, colors, texture, tools, position and size unchanged. Remove the ENTIRE grey-and-white checkerboard from the background and every opening between and beneath the legs and crossbars. The checkerboard is unwanted baked-in image content, not transparency. Output a PNG with a real RGBA alpha channel: all background pixels must have alpha 0, with clean antialiased alpha on object edges. Do not paint a checkerboard, white, grey or black background. Preserve the workbench and a very subtle translucent contact shadow only. No visual changes to the object. Actual transparent background is required.

Final transparency edit prompt:

Remove the background from this workbench image. Deliver a transparent PNG cutout with actual alpha transparency, including all holes between the legs. Keep the workbench unchanged.
