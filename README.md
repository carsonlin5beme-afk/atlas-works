# Atlas Works

Design a small workshop in 3D, choose equipment against a budget, and follow a part from a household problem to a prototype. Atlas Works runs in the browser using Three.js. The interactive scenes and test suites are included here.

## Run locally

From the folder containing this README, serve the static files with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

On Windows, the Python launcher can be used in place of python3. Open [the workshop](http://127.0.0.1:8000/) in a modern browser. The JavaScript modules need an HTTP server. No installation or application account is required.

## Try the fridge-to-workshop example

1. Open [Fridge Studio](http://127.0.0.1:8000/fridge/), choose Green onions, and inspect the long vegetable drawer.
2. Choose **Design divider feet**. Enter your sheet thickness and test the fit with a sample before printing both feet.
3. Choose **Compare 3D printers in Shop**. Set a budget and inspect what each purchase would add to the plan.
4. In [Workshop](http://127.0.0.1:8000/), explore the floor plan, energy scenarios and equipment placement.

## Project map

| Entry point | Purpose |
| --- | --- |
| dist/index.html | Workshop, layout and energy scenarios |
| dist/shop.html | Machine catalog, budget and project coverage |
| dist/factory.html | Guided machine demonstrations |
| dist/fridge/index.html | Food guide, refrigerator layout, pantry and printable guides |
| dist/parts.html | Prototype revisions and fit records |
| dist/build.html | Vacuum cart, cut lists, sheet layouts and assembly |
| dist/bench.html | Project index and vacuum component study |
| dist/room.html | Room design and construction studies |

Browser data belongs to the device and site origin. Save project exports before changing browsers or hostnames. No user's saved plans, reference photos or private project history are included.

## Run the checks

Use Node.js 24 from the project root. The camera check uses Node module hooks.

```sh
node verify.mjs
node check-works.mjs
node check-render.mjs
node check-camera.mjs
node check-machines.mjs
node check-motion.mjs
node check-shop.mjs
node check-market.mjs
node check-cart.mjs
node check-fridge.mjs
```

## Scope and credits

Models, operating envelopes, energy consumption and costs are planning estimates. Confirm clearances, load, power and safe installation with current manufacturer specifications. Confirm prices with sellers. Machine motion is illustrative. Verify physical measurements before making parts. The food guide links to the references behind its estimates.

Three.js and the bundled fonts retain their license notices in dist/lib, dist/fonts and dist/fridge/fonts. Equipment photos and marks belong to their respective owners. Model references and seller links are recorded in the app. This repository does not grant additional rights to third-party materials.
