# Optical source credits

## Apple Landmarks web port

Official sample: https://developer.apple.com/documentation/swiftui/landmarks-building-an-app-with-liquid-glass

Snapshot: `7cb327e44540`, retrieved 2026-11-13. Original SwiftUI source, localization, archive hash, license and web mapping: `src/vendor/optics/apple-landmarks/`.

The React port adopts the featured landmark, continent rails, detail toolbar and collection structure. The original sample license covers code and excludes accompanying photographs. No Apple photographs or SF Symbols are distributed. Six replacement photographs use independent Unsplash / CC0 licenses, with authors, source URLs and runtime hashes in `media.json`.

React, Radix and Motion provide web interactions; Sohum provides the optical mathematics. This is a web port of the sample design, not Apple's native SwiftUI renderer.

## Liquid Glass Optics

https://github.com/sohumsuthar/liquid-glass/tree/fb0e2dd45c1c76f2385dabffbb448c1099cd19cc

Current implementation adopts lib/glass-optics.mjs: Snell displacement, Fresnel reflectance, BK7 dispersion, rounded-rectangle SDF and map encoding. TypeScript annotations, cached optical maps, reflection rendering and React control composition are local adaptations. Original files and provenance are in src/vendor/optics/sohum/.

MIT License

Copyright (c) 2026 Sohum Suthar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Archived implementation: Liquid Glass React

https://github.com/rdev/liquid-glass-react/tree/ac48eab18d1f7f444ae30002d240cae29c863a21

Versions through 3.14 adopted ShaderDisplacementGenerator. Modified channel normalization, supplied a convex-bevel displacement model, and added React UI + scoped SVG filters. Upstream generator derives from shuding/liquid-glass.

Copyright 2025 MAX ROVENSKY

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


MIT License

Copyright (c) 2025 Shu Ding

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## Paper Shaders 0.0.82

https://github.com/paper-design/shaders

Apache-2.0. GodRays and LiquidMetal run directly from the installed package.

## Drei 10.7.9 / Three.js 0.186.1 / React Three Fiber 9.8.2

MIT. MeshTransmissionMaterial, Environment, Lightformer, OrbitControls and procedural geometry. Runtime license texts are included in src/data/notices.json.


## Liquid Glass interaction springs

https://github.com/0xysh/liquid-glass/tree/1f2142de02225d495c41bfb75acc41a3f807f940

`src/engine/spring.ts` is used unchanged in `src/components/materials/glass/liquid-spring.ts`. The workbench and glass optics use its analytical springs, press/release tuning and shared animation frame loop. Other controls and renderer from this project are not adopted.

MIT License

Copyright (c) 2026 Zaki Sheriff

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
