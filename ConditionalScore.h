#pragma once
#include "Scoring.h"

class ConditionalScore : public Scoring
{
    private:
        Species targetAnimalSp; // look for this animal in the forest
        Species targetTreeSp; // look for this tree in the forest
        CardCategory targetAnimalCat; // look for this animal category in the forest
        int points;
        int targetCount;
        char funcType;

    public:
        ConditionalScore(int points, char funcType, Species targetAnimalSp = Species::EMPTY, Species targetTreeSp = Species::EMPTY, CardCategory targetAnimalCat = CardCategory::EMPTY, int targetCount = 0)
        :  points(points), funcType(funcType), targetAnimalSp(targetAnimalSp), targetTreeSp(targetTreeSp), targetAnimalCat(targetAnimalCat), targetCount(targetCount) {}


        /*
        Calculates the score for a given card in a forest based on the function type.
        Returns the points if the condition is met, otherwise returns 0.

        Case 1: points if at least one target animal exists
        Case 2: points if the animal is on the target tree
        Case 3: points if all tree species are present
        Case 4: points if there are at least the target number of trees
        Case 5: points if a target animal category occupies the same tree
        Case 6: points if a target number of a specific animal share the same spot
        Case 7: points if there are at least the target number of a specific tree species
        Case 8: points for each tree of a specific species in the forest
        */
        int calculateScore(const Card& card, const Forest& forest) const override
        {
            Tree* currentTree = forest.findTree(card);

            switch (funcType)
            {
                case 1: 
                    // Lynx → 10 if at least 1 Roe Deer exists
                    if (targetAnimalSp != Species::EMPTY)
                    {
                        for (const auto& animal : forest.getAnimals())
                        {
                            if (animal->get_species() == targetAnimalSp)
                            {
                                return points;
                            }
                        }
                    }
                    break;

                case 2:
                    // Red Squirrel → 5 if on an Oak
                    if (currentTree != nullptr && targetTreeSp != Species::EMPTY)
                    {
                        if (targetTreeSp == currentTree->get_species())
                        {
                            return points;
                        }
                    }
                    break;

                case 3:
                    // Wild Strawberries → 10 if all tree species are present
                    return forest.allTreesPresent() ? points : 0;

                case 4:
                    // Moss → 10 if there are at least 10 trees
                    if (forest.countTrees() >= targetCount)
                    {
                        return points;
                    }
                    break;

                case 5:
                    // European Fat Dormouse → 15 if a bat occupies the same tree
                    if (currentTree != nullptr && targetAnimalCat != CardCategory::EMPTY)
                    {
                        for (const auto& animal : currentTree->get_attached_cards())
                        {
                            if (animal->belongsToCategory(targetAnimalCat))
                            {
                                return points;
                            }
                        }
                    }
                    break;

                case 6:
                    // Common Toad → 5 if 2 Common Toads share its spot
                    if (currentTree != nullptr && targetAnimalSp != Species::EMPTY)
                    {
                        int count = 0;

                        for (const auto& animal : currentTree->get_bottom())
                        {
                            if (animal->get_species() == targetAnimalSp)
                            {
                                count++;
                            }
                        }

                        if (count >= targetCount)
                        {
                            return points;
                        }
                    }
                    break;

                //Beech scores 5 points if there are at least four Beeches in the forest.
                case 7:
                {
                    if (forest.countSpecies(targetTreeSp) >= targetCount)
                    {
                        return points;
                    }

                    break;
                }

                //Roe Deer scores 3 points for each of the same tree symbol in the forest.
                // Roe Deer scores 3 points per matching tree symbol.
                case 8:
                {
                    return points * card.getMatchingSymbolCount();
                }
            }

            return 0;
        }
};

