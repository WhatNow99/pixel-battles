import { Episode2 } from "../types";
import { cannae2 } from "./cannae2";
import { normandie } from "./normandie";
import { thermopylen } from "./thermopylen";
import { troja } from "./troja";
import { cuchi } from "./cuchi";

// v2 episodes (Feldmarschall Fips). Each becomes a composition with its id (+ "<id>-cover").
export const episodes2: Episode2[] = [cannae2, normandie, thermopylen, troja, cuchi];
