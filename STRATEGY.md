# Strategy

Read the input into a Buffer and scan ASCII words. An open-addressed table stores each distinct word's buffer offset, length, 32-bit FNV-1a hash, and count. A hash and length match is confirmed byte by byte, so collisions never merge distinct words. The table grows at half occupancy. Convert distinct words to strings and maintain a sorted list of at most ten entries, ordered by descending count and ascending word.

Local benchmark, Node v24.22.1 (Node 22 was not available): median of five in-process runs after two warmups, milliseconds. Inputs are the public practice example, a generated 4 MB Zipf-ish 30,000-word vocabulary, and a generated 4 MB workload with up to 300,000 distinct words. All results were checked against the Map/full-sort baseline. These timings exclude process startup and file I/O and are not grader timings.

| Approach | Practice | Zipf-ish | Many distinct |
| --- | ---: | ---: | ---: |
| Byte scan, Map, full sort | 105.90 | 265.87 | 708.61 |
| Byte scan, Map, bounded top 10 | 57.05 | 239.07 | 388.60 |
| Exact byte-checked hash table, bounded top 10 (final algorithm) | 21.60 | 54.21 | 261.80 |
