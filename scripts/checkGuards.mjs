import { checkRepeated } from "./guards/repeated.mjs";
import { checkUntested } from "./guards/untested.mjs";
import { checkUnused } from "./guards/unused.mjs";

checkUntested();
checkRepeated();
checkUnused();
