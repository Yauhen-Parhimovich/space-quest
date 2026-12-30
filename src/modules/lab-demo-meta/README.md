# Lab demo meta (`@modules/lab-demo-meta`)

`LabDemoMeta` — the "About this sandbox" block for both apps: actual stack, AI contribution and
links to the sandbox module and its tests on GitHub.

A new sandbox needs an entry in `LAB_DEMO_FILES` and `LAB_DEMO_STACK`; a unit test checks that the
linked files exist. The block is a module of its own, not a part of `@modules/lab-demos`: the Space
start bundle includes everything that module exports.
