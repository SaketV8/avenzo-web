// https://github.com/pacocoursey/next-themes/issues/368

// ========================================
// original
// ========================================
// @ElasticBottle I have the same issue... It's even reproducible when running opennextjs-cloudflare build && opennextjs-cloudflare preview locally, so it must have something to do with the worker runtime's optimizations...

// I just found a workaround, in layout.tsx, add the following head tag inside the html tag:

//     <html lang="en" suppressHydrationWarning>
//       <head>
//         <script
//           // Workaround for https://github.com/pacocoursey/next-themes/issues/368
//           dangerouslySetInnerHTML={{
//             __html:
//               "(function(){try{var t=localStorage.getItem('theme');var s=window.matchMedia('(prefers-color-scheme: dark)').matches;if(t==='dark'||(!t&&s)){document.documentElement.classList.add('dark');}}catch(e){}})();",
//           }}
//           data-cfasync="false"
//         />
//       </head>
// (the data-cfasync="false" is optional when using without rocket loader)

// ========================================
// Component
// ========================================

// I initially set dark mode and start with the system (default: dark)
// if you want to use other theme like light then modify the code accodingly

export default function CFthemeFixScript() {
  return (
    <script
      data-cfasync="false"
      dangerouslySetInnerHTML={{
        __html: `
          (function () {
            try {
              var theme = localStorage.getItem('theme');
              var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

              // Fixed Logic: Only apply dark if explicitly 'dark',
              // or if there is no theme/system theme AND the OS is dark.
              if (theme === 'dark' || ((theme === 'system' || !theme) && systemDark)) {
                document.documentElement.classList.add('dark');
              } else {
                document.documentElement.classList.remove('dark');
              }
            } catch (e) {}
          })();
        `,
      }}
    />
  );
}