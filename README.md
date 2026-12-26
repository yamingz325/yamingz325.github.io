# Yaming Zheng · engineering portfolio

This is a static portfolio for [yamingz325.github.io](https://yamingz325.github.io). GitHub Pages publishes the `main` branch, so other people can open the site after changes land there.

You do not need a build step. Edit the content files, drop media into `media/`, then commit and push.

## Preview locally

```bash
python3 -m http.server 8000
```

Then open [http://127.0.0.1:8000](http://127.0.0.1:8000). Opening `index.html` as a file will not load the JSON content.

## Update your name, bio, and contact links

Edit [`content/site.json`](content/site.json):

- `name`, `role`, `affiliation`, `location`
- `tagline`, `intro`, `about`
- `email` (leave empty to hide it)
- `links` and `skills`

## Add or edit a project

1. Copy [`content/project.template.json`](content/project.template.json).
2. Paste the object into the array in [`content/projects.json`](content/projects.json).
3. Give it a unique `slug`. The project page is `project.html?p=your-slug`.
4. Write the `summary`, `description`, and `highlights`.

Projects appear on the home page in the order they are listed.

## Add images and video

1. Create a folder: `media/projects/your-slug/`.
2. Put photos (`.jpg`, `.png`, `.webp`, `.gif`, `.svg`) and videos (`.mp4` is the most reliable) in that folder.
3. Point `cover` and each `media` entry at those files, for example `media/projects/your-slug/demo.mp4`.

Use `"type": "image"` or `"type": "video"`. Videos can include a `poster` image.

GitHub rejects files larger than 100 MB. Keep videos compressed, and prefer MP4 (H.264).

## Publish

Commit the content and media files, then merge or push to `main`. GitHub Pages updates [https://yamingz325.github.io](https://yamingz325.github.io) after the Pages build finishes.
