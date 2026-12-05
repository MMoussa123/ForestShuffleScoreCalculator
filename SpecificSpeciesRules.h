#pragma once
#include "Scoring.h"

class SpecificSpeciesRules : public Scoring
{
    private:
        vector<const Forest*> otherForests;

    public:
        SpecificSpeciesRules(const vector<const Forest*>& otherForests) : otherForests(otherForests) {}

        int calculateScore(const Card& card, const Forest& forest) const override
        {
            switch (card.get_species())
            {
                case Species::BEECH_MARTEN:
                {
                    int fullTreeCount = 0;

                    for (const auto& tree : forest.getTrees())
                    {
                        if (tree->is_fully_occupied())
                        {
                            fullTreeCount++;
                        }
                    }

                    return 5 * fullTreeCount;
                }

                case Species::FALLOW_DEER:
                    return 3 * forest.countCategory(CardCategory::HOOVE);

                case Species::TREE_FERNS:
                    return 6 * forest.countCategory(CardCategory::AMPHIBIAN);

                case Species::RED_DEER:
                    return forest.countCategory(CardCategory::TREE) +
                        forest.countCategory(CardCategory::PLANT);

                case Species::LINDEN:
                {
                    int myLinCount = forest.countSpecies(Species::LINDEN);

                    for (auto otherF : otherForests)
                    {
                        if (myLinCount < otherF->countSpecies(Species::LINDEN))
                        {
                            return 1;
                        }
                    }

                    return 3;
                }

                case Species::GREAT_SPOTTED_WOODPECKER:
                {
                    int myTreeCount = forest.countTrees();

                    for (auto otherF : otherForests)
                    {
                        if (myTreeCount < otherF->countTrees())
                        {
                            return 0;
                        }
                    }

                    return 10;
                }
            }
            
            return 0;
        }

};