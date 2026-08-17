// "use client";

// import { useEffect, useState } from "react";
// import QRCode from "qrcode";
// import { Card, CardContent } from "@/components/ui/card";

// interface TicketCardProps {
//   ticketNumber: string;
// }

// export default function TicketCard({ ticketNumber }: TicketCardProps) {
//   const [qrSrc, setQrSrc] = useState<string>("");

//   useEffect(() => {
//     QRCode.toDataURL(ticketNumber, {
//       width: 220,
//       margin: 2,
//       color: {
//         dark: "#000000",
//         light: "#ffffff",
//       },
//     }).then(setQrSrc);
//   }, [ticketNumber]);

//   return (
//     <Card className="border-dashed bg-green-50/50">
//       <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
//         <div>
//           <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase">
//             Avenzo
//           </p>
//           <p className="text-sm text-muted-foreground mt-1">
//             You are welcome!
//           </p>
//         </div>

//         {qrSrc ? (
//           <img
//             src={qrSrc}
//             alt="Event QR Code"
//             className="rounded-lg border bg-white p-2"
//           />
//         ) : (
//           <div className="w-55 h-55 bg-muted rounded-lg animate-pulse" />
//         )}

//         <div className="space-y-1">
//           <p className="text-xs text-muted-foreground uppercase tracking-wide">
//             Ticket Number
//           </p>
//           <p className="text-sm font-mono font-semibold text-foreground">
//             {ticketNumber}
//           </p>
//         </div>
//       </CardContent>
//     </Card>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Card, CardContent } from "@/components/ui/card";
import { Ticket } from "lucide-react";

interface TicketCardProps {
  ticketNumber: string;
}

export default function TicketCard({ ticketNumber }: TicketCardProps) {
  const [qrSrc, setQrSrc] = useState<string>("");

  useEffect(() => {
    QRCode.toDataURL(ticketNumber, {
      width: 160,
      margin: 1,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    }).then(setQrSrc);
  }, [ticketNumber]);

  return (
    <div className="relative">
      {/* Top U-cut notch */}
      {/* <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-background z-10" /> */}

      {/* Bottom U-cut notch */}
      {/* <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-background z-10" /> */}

      <Card className="overflow-hidden border-dashed">
        <CardContent className="p-0 flex flex-row">
          {/* Left — QR & Ticket Number */}
          <div className="flex-1 p-6 flex flex-col items-center justify-center gap-3">
            {qrSrc ? (
              <img
                src={qrSrc}
                alt="Event QR Code"
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-md border bg-white p-1"
              />
            ) : (
              <div className="w-28 h-28 sm:w-32 sm:h-32 bg-muted rounded-md animate-pulse" />
            )}

            <div className="text-center space-y-0.5">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                Ticket Number
              </p>
              <p className="text-xs font-mono font-semibold tracking-wide">
                {ticketNumber}
              </p>
            </div>
          </div>

          {/* Vertical dashed tear line */}
          <div className="relative w-px my-4">
            <div className="absolute inset-0 border-l-2 border-dashed border-muted-foreground/25" />
          </div>

          {/* Right — Branding */}
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center gap-3">
            <div className="space-y-1">
              <p className="text-xl font-black tracking-[0.35em] text-primary uppercase">
                Avenzo
              </p>
              <p className="text-sm text-muted-foreground">
                You are welcome!
              </p>
            </div>

            <div className="flex flex-col items-center gap-1.5 mt-1">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Ticket className="w-5 h-5 text-green-700" />
              </div>
              {/* <p className="text-[10px] uppercase tracking-wider text-green-700 font-semibold">
                Admitted
              </p> */}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}