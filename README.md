<!-- learn-with-phoebe hub banner -->
> ### 📚 Part of [**Learn with Phoebe**](https://phoebefu6.github.io/learn-with-phoebe/)
> The shelf of 282 free, hands-on courses on AI, data, and the craft around them. **[Browse every course ↗](https://phoebefu6.github.io/learn-with-phoebe/)**
<!-- /learn-with-phoebe hub banner -->

# learn-data-mesh-operating-model-with-phoebe

Six 45-minute sessions on data mesh and the data operating model, for leaders. One question: should each business unit own its data, and who pays? By Phoebe Fu.

1. The central team that became a queue
2. Domains: where to cut
3. The shared platform
4. Rules set together, checked by machine (the bench)
5. Funding and staffing it
6. When to say no to mesh

## Run it

Static HTML, no build step and no network needed for the widgets. Serve the folder and open `index.html`:

    python3 -m http.server 8000

## Check the numbers

    node materials/dmo-canon.js > node.json                           # under a minute
    python3 materials/dmo_reference.py > python.json                  # a minute or two, uses all cores
    python3 materials/compare_canon.py python.json node.json          # must report 0 mismatches
    python3 materials/compare_canon.py python.json node.json --plant  # must fail

## Licences and data

- Varnholt, its people, questions and numbers are constructed. No real company data is used.
- Work times, wages, tool prices and error rates are assumptions. Most can be changed on the bench.
- Articles, papers and vendor pages are linked and summarised, not copied. Product names belong to their owners.
