import React from 'react';

const strokeProps = {
  fill: 'transparent',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeWidth: 2,
  stroke: 'currentColor',
};

export function GithubIcon({ size = 20, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} role="presentation" {...props}>
      <path
        d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
        {...strokeProps}
      />
    </svg>
  );
}

export function XIcon({ size = 20, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} role="presentation" {...props}>
      <path
        d="M 1 1 L 8.562 12.005 M 8.562 12.005 L 1.43 20 M 8.562 12.005 L 15 20 L 20 20 L 12.438 8.995 M 12.438 8.995 L 19 1 L 14 1 L 8.562 12.005 M 12.438 8.995 L 6 1 L 1 1"
        transform="translate(1.5 1.5) scale(0.85)"
        {...strokeProps}
      />
    </svg>
  );
}

export function InstagramIcon({ size = 20, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} role="presentation" {...props}>
      <path
        d="M 16 4.022 L 16 4 M 4 20 L 16 20 C 18.209 20 20 18.209 20 16 L 20 4 C 20 1.791 18.209 0 16 0 L 4 0 C 1.791 0 0 1.791 0 4 L 0 16 C 0 18.209 1.791 20 4 20 Z M 14.444 10 C 14.444 12.455 12.455 14.444 10 14.444 C 7.545 14.444 5.556 12.455 5.556 10 C 5.556 7.545 7.545 5.556 10 5.556 C 12.455 5.556 14.444 7.545 14.444 10 Z"
        transform="translate(2 2)"
        {...strokeProps}
      />
    </svg>
  );
}

export function LinkedinIcon({ size = 20, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} role="presentation" {...props}>
      <g transform="translate(2 2)">
        <path d="M 4 2 C 4 3.105 3.105 4 2 4 C 0.895 4 0 3.105 0 2 C 0 0.895 0.895 0 2 0 C 3.105 0 4 0.895 4 2 Z" {...strokeProps} />
        <path d="M 0 7 L 4 7 L 4 20 L 0 20 Z" {...strokeProps} />
        <path
          d="M 0 20 L 4 20 L 4 13 C 4 11.895 4.895 11 6 11 C 7.105 11 8 11.895 8 13 L 8 20 L 12 20 L 12 13 C 12 9.686 9.314 7 6 7 C 2.686 7 0 9.686 0 13 Z"
          transform="translate(8 0)"
          {...strokeProps}
        />
      </g>
    </svg>
  );
}

export function YoutubeIcon({ size = 20, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} role="presentation" {...props}>
      <g transform="translate(2 5)">
        <path
          d="M 0.45 1.993 C 0.579 1.091 1.319 0.415 2.227 0.35 C 4.164 0.212 7.536 0 10 0 C 12.464 0 15.836 0.212 17.773 0.35 C 18.681 0.415 19.421 1.091 19.55 1.993 C 19.749 3.377 20 5.436 20 7 C 20 8.565 19.749 10.623 19.55 12.008 C 19.421 12.909 18.681 13.585 17.773 13.65 C 15.836 13.788 12.464 14 10 14 C 7.536 14 4.164 13.788 2.227 13.65 C 1.319 13.585 0.579 12.909 0.45 12.008 C 0.251 10.623 0 8.565 0 7 C 0 5.436 0.251 3.377 0.45 1.993 Z"
          {...strokeProps}
        />
        <path d="M 6 3.464 L 0 6.928 L 0 0 Z" transform="translate(8.5 3.536)" {...strokeProps} />
      </g>
    </svg>
  );
}
