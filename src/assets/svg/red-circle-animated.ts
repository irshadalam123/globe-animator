const animatedSVG = `
<svg width="512" height="512" viewBox="0 0 512 512"
     xmlns="http://www.w3.org/2000/svg">
  <circle cx="256" cy="256" r="80" fill="red">
    <animate
      attributeName="r"
      from="40"
      to="200"
      dur="2s"
      repeatCount="indefinite" />
  </circle>
</svg>
`;

export default animatedSVG;
