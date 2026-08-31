"use client"

import { useState } from "react";

function Disclosure() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div id="fried-rice-recipe">Recipe for fried rice...</div>
      <p>By chef Abdulazeez</p>
      <button
        aria-expanded={isOpen}
        aria-controls="details-fried-rice-recipe"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
      >
        Details
      </button>
      <div
        id="details-fried-rice-recipe"
        hidden={!isOpen}
      >
        <p>Recipe for fried rice:</p>
        <ul>
          <li>Rice</li>
          <li>Groundnut oil</li>
          <li>Liver</li>
          <li>Corn-beef</li>
          <li>Pepper</li>
        </ul>
      </div>
    </>
  );
}

export default Disclosure;