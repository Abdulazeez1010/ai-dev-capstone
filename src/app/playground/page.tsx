import Disclosure from "../../../playground/Disclosure";
import Tab from "../../../playground/Tab";
import ModalDialog from "../../../playground/ModalDialog";

export default function PlaygroundPage() {
  return (
    <div className="space-y-12">
      <section>
        <h2 className="font-bold mb-2">Disclosure</h2>
        <Disclosure />
      </section>
      <section>
        <h2 className="font-bold mb-2">Tabs</h2>
        <Tab />
      </section>
      <section>
        <h2 className="font-bold mb-2">Modal</h2>
        <ModalDialog />
      </section>
    </div>
  );
}