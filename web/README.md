# Medicine label reader, web version

Open a photo of a medicine packet and see what the medicine is for. The photo is read in the browser with Tesseract.js and is not uploaded.

- `medicines.json` is made from the CSV files: `python web/make-data.py`
- Test: `node --test web/match.test.mjs`
- Run: `python -m http.server --directory web`

It found the right medicine in 6 of our 15 test photos and named no wrong one. The desktop app in this repository uses PaddleOCR. Doses are left out on purpose, because some rows have them in the wrong column. Not medical advice.

Original app by Jijash Shrestha, Kshitij Shrestha and Savin Tiwari.
