#pragma once
#include "Scoring.h"

class SameCategoryScoreRule : public Scoring
{
    private:
        CardCategory targetCategory; // look for this category in the forest

    public:
        SameCategoryScoreRule(CardCategory targetCategory) : targetCategory(targetCategory){}

        int calculateScore(const Card& card, const Forest& forest) const override
        {
            vector<Species> differentSpecies;
            
            for (const auto& animal : forest.getAnimals())
                {
                    if (animal->belongsToCategory(targetCategory))
                    {
                        differentSpecies.push_back(animal->get_species());
                    }
                }

            // sort the species list
            sort(differentSpecies.begin(), differentSpecies.end());

            // remove duplicate species from the list
            differentSpecies.erase(unique(differentSpecies.begin(), differentSpecies.end()), differentSpecies.end());

            int count = differentSpecies.size();

            switch (targetCategory)
            {
                case CardCategory::BUTTERFLY:
                    switch (count)
                    {
                        case 1: return 0;
                        case 2: return 3;
                        case 3: return 6;
                        case 4: return 12;
                        case 5: return 20;

                        default: return 0;
                    }

                case CardCategory::BAT:
                    return (count >= 3) ? 5 : 0;
            }

            return 0;
        }
};