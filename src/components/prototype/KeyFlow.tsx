// A short picture of how a security key proves identity: a signed request goes from the key to the
// server and is verified, with no password sent. Pure CSS motion (src/styles/motion.css); with reduced
// motion it shows the finished state.
export function KeyFlow() {
  return (
    <figure className="keyflow rv">
      <svg
        viewBox="0 0 520 110"
        role="img"
        aria-label="A signed request travels from the key to the server and is verified"
      >
        <circle className="kf-node" cx="52" cy="48" r="32" />
        <text className="kf-label" x="52" y="53">
          Key
        </text>
        <line className="kf-line" x1="92" y1="48" x2="428" y2="48" />
        <circle className="kf-pk" cx="100" cy="48" r="4.5" />
        <circle className="kf-pk" cx="100" cy="48" r="4.5" />
        <circle className="kf-pk" cx="100" cy="48" r="4.5" />
        <circle className="kf-node srv" cx="468" cy="48" r="32" />
        <path className="kf-check" d="M452 49 l11 11 l21 -23" />
        <text className="kf-label" x="52" y="102">
          Signs the request
        </text>
        <text className="kf-label" x="468" y="102">
          Verifies it
        </text>
      </svg>
      <figcaption>
        The key signs each request. The server checks it. No password is sent.
      </figcaption>
    </figure>
  );
}
