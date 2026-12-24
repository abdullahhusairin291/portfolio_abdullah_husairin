# Client logos

Drop one logo file per company here (SVG or PNG with a transparent background works best), then set its path in `src/data/portfolio.ts`:

```ts
{ name: "PT Kasprima", note: "Employer, 2025 to now", logo: "/images/clients/kasprima.svg" },
```

Logos are shown in grayscale and switch to full color on hover. A company without a `logo` shows its name as text.
