# How the horse, the rider, the coach and the black dog got their shapes

James, 28 December 2026: the first ones looked "too much like animated sticks". These are cut out of Eadweard Muybridge's photographs in *Animal Locomotion*, 1887, from the Wellcome Collection (public domain mark). The coach is drawn in `coach.py`.

- `seg.py` cuts out the galloping mare and her rider (images L0038057 to L0038072, saved as h1.jpg to h16.jpg, 800 wide).
- `dog.py` cuts out the running mastiff (B11861939, 3600 wide, cropped to the top two rows as dogp.png).
- `pts.py` mends what they missed, puts a cloak on the rider, takes him off again for the coach horses, and fills each outline with spots that know where they go in the next picture.
- `coach.py` adds the coach. The result is `data/ghostshapes.json`, which only the camera page loads.
- `eye` in the hound says where its eye is in each of the eight photographs, found by looking at them. Keep it if the shapes are made again.
