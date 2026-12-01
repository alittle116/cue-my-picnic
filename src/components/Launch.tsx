// Launch screen from Figma: the white key (the app icon) on dark, with its LED, and a small line at the bottom.
// Shown while the app opens and loads the library, then fades out.
export function Launch({ leaving }: { leaving: boolean }) {
  return (
    <div className={`launch${leaving ? ' leaving' : ''}`} role="status" aria-label="Loading Cue My Picnic">
      <div className="launch-key">
        <i className="launch-led" />
        <h1>
          <span>Cue My</span>
          <span>Picnic</span>
        </h1>
      </div>
      <p className="launch-line">What&rsquo;s spinning?</p>
    </div>
  );
}
