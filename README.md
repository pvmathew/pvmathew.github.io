# pavinmathew.com

A static site served by GitHub Pages. There is no build step.

## Add a blog post

1. Write the post in Markdown and save it as `posts/my-post.md`. Leave the title out of the file.
2. Add it to `posts/posts.json`:

   ```json
   { "slug": "my-post", "date": "2027-01-15", "title": { "en": "My post", "ja": "私の投稿" } }
   ```

   `slug` is the file name without `.md`. The Japanese title is optional.

The newest post comes first. Each post has its own link, such as `pavinmathew.com/#post-my-post`.

## Change text

Every line of text in `index.html` has its English and Japanese versions next to each other.

## Preview

Run `python3 -m http.server` in this folder and open http://localhost:8000. Opening `index.html` directly doesn't load the posts.
