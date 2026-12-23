import { Episode2 } from "../types";
import { cannae2 } from "./cannae2";
import { normandie } from "./normandie";
import { bastarde } from "./bastarde";

// v2 episodes (Feldmarschall Fips). Each becomes a composition with its id (+ "<id>-cover").
export const episodes2: Episode2[] = [cannae2, normandie, bastarde];
