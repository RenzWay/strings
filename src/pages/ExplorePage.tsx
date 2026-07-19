import { useState } from "react";
import { CardTren } from "../components/CardTren";
import { HeaderExplore } from "../components/header-explore";

const dummy = [
  { subTitle: "trending", title: "Ijasah jokowi", category: "For you" },
];
export default function ExplorePage() {
  const [pager, setPager] = useState("For you");

  return (
    <section>
      <HeaderExplore pager={pager} onPagerChange={setPager} />

      <div>
        <CardTren item={dummy} />
      </div>
    </section>
  );
}
