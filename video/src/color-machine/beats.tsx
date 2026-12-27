import { createContext, useContext } from "react";
import { BEATS, type Beats } from "./timing";

const BeatsContext = createContext<Beats>(BEATS);

/** Bir sahnenin vuruşlarını değiştirir; verilmezse deneme sahnesininki geçerli. */
export const BeatsProvider = BeatsContext.Provider;

export const useBeats = () => useContext(BeatsContext);
