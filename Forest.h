#pragma once
// Portable standard headers (<bits/stdc++.h> is GCC-only and breaks clang/Emscripten).
#include <algorithm>
#include <string>
#include <vector>

#include "Tree.h"

class Forest
{
    private:
        vector <Tree*> trees;
        vector <Card*> animals;
        vector <Card*> cave;
    
    public:
        virtual ~Forest() = default;

        // Tree getters and adders
        void addTree(Tree* tree) { trees.push_back(tree); }
        vector<Tree*> getTrees() const { return trees; }
        
        
        // Animal getters and adders
        void addAnimal(Card* animal) { animals.push_back(animal); }
        vector<Card*> getAnimals() const { return animals; }
        

        // Cave getters and adders
        void addToCave(Card* card) { cave.push_back(card); }
        vector<Card*> getCave() const { return cave; }

        // Checks if all tree species are present
        bool attachCard(Tree* tree, Card* card, string position)
        {
            if (tree == nullptr || card == nullptr)
            {
                return false;
            }

            if (position == "top")
                tree->set_top(card);
            else if (position == "bottom")
                tree->set_bottom(card);
            else if (position == "left")
                tree->set_left(card);
            else if (position == "right")
                tree->set_right(card);
            else
                return false;

            addAnimal(card);
            return true;
        }
        
        bool allTreesPresent() const
        {
            return countSpecies(Species::LINDEN) > 0 &&
            countSpecies(Species::OAK) > 0 &&
            countSpecies(Species::SILVER_FIR) > 0 &&
            countSpecies(Species::BIRCH) > 0 &&
            countSpecies(Species::BEECH) > 0 &&
            countSpecies(Species::SYCAMORE) > 0 &&
            countSpecies(Species::DOUGLAS_FIR) > 0 &&
            countSpecies(Species::HORSE_CHESTNUT) > 0;
        }

        Tree* findTree(const Card& card) const
        {
            for (const auto& tree : trees)
            {
                for (const auto& attached : tree->get_attached_cards())
                {
                    if (attached == &card)
                    {
                        return tree;
                    }
                }
            }

            return nullptr;
        }

        int countSpecies(Species target) const
        {
            int count = 0;

            for (const auto& tree : trees)
            {
                if (tree->get_species() == target)
                {
                    count++;

                    for (const auto& card : tree->get_attached_cards())
                    {
                        if (card->get_species() == Species::VIOLET_CARPENTER_BEE)
                        {
                            count++;
                        }
                    }
                }
            }

            for (const auto& animal : animals)
            {
                if (animal->get_species() == target)
                {
                    count++;
                }
            }

            return count;
        }

        int countCategory(CardCategory target) const
        {
            int count = 0;

            if (target == CardCategory::TREE)
            {
                return countTrees();
            }

            for (const auto& animal : animals)
            {
                if (animal->belongsToCategory(target))
                {
                    count++;
                }
            }

            return count;
        }

        int countTrees() const
        {
            return trees.size() + countSpecies(Species::VIOLET_CARPENTER_BEE);
        }
};