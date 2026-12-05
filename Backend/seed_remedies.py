"""
One-time script to seed home_remedies with common, well-known folk remedies.
Run anytime after schema changes: python seed_remedies.py
Upserts by title — safe to re-run.
"""
from app.database import SessionLocal
from app.models.home_remedy import HomeRemedy

REMEDIES = [
    {
        "title": "Turmeric & Honey Mask",
        "skin_concern": "acne",
        "skin_type": None,
        "image_filename": "turmeric-honey.jpg",
        "description": "A classic anti-inflammatory mask using turmeric's natural properties with honey's soothing effect.",
        "ingredients": "1 tsp turmeric powder, 1 tbsp raw honey",
        "steps": "Mix into a smooth paste. Apply to clean face, avoiding eyebrows and hairline (turmeric can stain). Leave 15 minutes, rinse with lukewarm water.",
        "caution_note": "Turmeric can temporarily stain skin yellow. Patch test first; discontinue if irritation occurs.",
    },
    {
        "title": "Besan & Curd Cleanser",
        "skin_concern": "oiliness",
        "skin_type": "oily",
        "image_filename": "besan-curd.jpg",
        "description": "Gram flour (besan) gently absorbs excess oil while curd provides mild lactic acid exfoliation.",
        "ingredients": "2 tbsp besan (gram flour), 1 tbsp plain curd (yogurt)",
        "steps": "Mix into a paste. Apply evenly, let it dry for 10-12 minutes, then rub off gently in circular motions before rinsing.",
        "caution_note": "Avoid if allergic to dairy or chickpea-derived products.",
    },
    {
        "title": "Aloe Vera Gel (Fresh)",
        "skin_concern": "dryness",
        "skin_type": "dry",
        "image_filename": "aloe-vera.jpg",
        "description": "Pure aloe vera gel is widely used as a lightweight, soothing moisturizer for dry or irritated skin.",
        "ingredients": "Fresh aloe vera leaf",
        "steps": "Slice the leaf, scoop out the clear gel, apply directly to clean skin. Leave on or rinse after 20 minutes.",
        "caution_note": "Patch test first — some people are sensitive to aloe. Avoid the yellow latex layer just under the skin.",
    },
    {
        "title": "Multani Mitti & Rose Water Pack",
        "skin_concern": "oiliness",
        "skin_type": "oily",
        "image_filename": "multani-mitti.jpg",
        "description": "Multani mitti (Fuller's earth) is a traditional oil-absorbing clay, paired with rose water for a cooling effect.",
        "ingredients": "2 tbsp multani mitti, rose water (enough to form a paste)",
        "steps": "Mix to a smooth paste. Apply a thin layer, leave until just dry (10-15 min), rinse with lukewarm water.",
        "caution_note": "Can be very drying — not recommended for dry or sensitive skin. Don't let it fully harden and crack on the face.",
    },
    {
        "title": "Tomato & Gram Flour Scrub",
        "skin_concern": "dullness",
        "skin_type": None,
        "image_filename": "tomato-besan.jpg",
        "description": "Tomato's mild natural acidity combined with besan's gentle exfoliation to brighten tired-looking skin.",
        "ingredients": "1/2 ripe tomato (mashed), 1 tbsp besan",
        "steps": "Mix into a paste, massage gently onto damp skin in circular motions for 2-3 minutes, rinse with cool water.",
        "caution_note": "Tomato can increase sun sensitivity — use sunscreen afterward, and avoid on broken or sunburnt skin.",
    },
    {
        "title": "Cucumber Slices for Puffiness",
        "skin_concern": "dark circles",
        "skin_type": None,
        "image_filename": "cucumber.jpg",
        "description": "Chilled cucumber is a simple, widely-used way to cool and de-puff the under-eye area.",
        "ingredients": "1 chilled cucumber",
        "steps": "Cut into thick slices, chill further in the fridge if needed, place over closed eyes for 10-15 minutes.",
        "caution_note": "A temporary cosmetic effect only — not a treatment for underlying causes of dark circles.",
    },
    {
        "title": "Oatmeal & Milk Soothing Mask",
        "skin_concern": "sensitivity",
        "skin_type": "sensitive",
        "image_filename": "oatmeal-milk.jpg",
        "description": "Finely ground oats are known for calming irritated or reactive skin, with milk adding mild moisture.",
        "ingredients": "2 tbsp finely ground oats, 2-3 tbsp milk",
        "steps": "Mix into a thick paste, let oats soften for 5 minutes, apply to face, leave 15 minutes, rinse with lukewarm water.",
        "caution_note": "Avoid if allergic to dairy; use a dairy-free alternative like water or oat milk instead.",
    },
    {
        "title": "Neem Paste Spot Treatment",
        "skin_concern": "acne",
        "skin_type": "oily",
        "image_filename": "neem.jpg",
        "description": "Neem leaves have long been used in traditional skincare for their natural antibacterial properties.",
        "ingredients": "A handful of fresh neem leaves, a little water",
        "steps": "Grind leaves with a little water into a paste. Apply directly to blemishes as a spot treatment, leave 10 minutes, rinse.",
        "caution_note": "Can be strong-smelling and slightly drying. Patch test before full-face use.",
    },
    {
        "title": "Sandalwood & Rose Water Paste",
        "skin_concern": "pigmentation",
        "skin_type": None,
        "image_filename": "sandalwood.jpg",
        "description": "A traditional combination believed to help soothe skin and even out tone over consistent use.",
        "ingredients": "1 tbsp sandalwood powder, rose water (enough for a paste)",
        "steps": "Mix to a smooth paste, apply evenly, leave 20 minutes, rinse with cool water.",
        "caution_note": "Results, if any, are gradual and vary by individual. Not a substitute for dermatologist-recommended pigmentation treatment.",
    },
    {
        "title": "Coconut Oil Night Moisturizer",
        "skin_concern": "dryness",
        "skin_type": "dry",
        "image_filename": "coconut-oil.jpg",
        "description": "A simple, widely available overnight moisturizer for very dry skin patches.",
        "ingredients": "1-2 tsp virgin coconut oil",
        "steps": "Warm a small amount between palms, massage gently onto clean, slightly damp skin before bed.",
        "caution_note": "Can be comedogenic (pore-clogging) for acne-prone or oily skin — best suited for dry skin only.",
    },
]


def seed():
    db = SessionLocal()
    try:
        added = 0
        updated = 0
        for r in REMEDIES:
            existing = db.query(HomeRemedy).filter(HomeRemedy.title == r["title"]).first()
            if existing:
                for key, value in r.items():
                    setattr(existing, key, value)
                updated += 1
            else:
                db.add(HomeRemedy(**r))
                added += 1
        db.commit()
        print(f"Added {added} new, updated {updated} existing remedies.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()