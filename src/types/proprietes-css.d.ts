import "react";

declare module "react" {
  interface CSSProperties {
    [propriete: `--${string}`]: string | number | undefined;
  }
}
