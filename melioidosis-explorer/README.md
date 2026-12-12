# Melioidosis Explorer

A three-page website for our Computational Biology project: the disease, every dataset, and every model result.
Built with Next.js. Swipe, use the tabs, or the arrow keys.

## Put it online with Vercel (one time)

You need Node.js. Check in Terminal:

    node -v

If it says "command not found", install the LTS version from https://nodejs.org first.

Then, in this folder:

    cd "/Users/richard/Documents/Binus/Semester 5/Computation Bio 1/melioidosis-explorer"
    npx vercel

- It opens your browser to log in. Sign up free with GitHub or email.
- Press Enter for every question (the defaults are right).
- It prints a preview link when done.

To make the main public link:

    npx vercel --prod

You get a link like https://melioidosis-explorer.vercel.app

## Update it later

Change files, then run `npx vercel --prod` again.

## Run it on your own Mac (optional)

    npm install
    npm run dev

Open http://localhost:3000

## Files

- `app/` — page layout, styles, icon
- `components/Explorer.js` — the page content
- `lib/explorer.js` — charts, map, microscope and soil simulator
- `lib/data.json` — map sites, zero-shot results and West Africa predictions
