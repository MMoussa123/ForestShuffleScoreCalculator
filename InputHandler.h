#pragma once

#include "Game.h"
#include "CardFactory.h"
#include "ScoreCalculator.h"
#include <iostream>
#include <limits>
#include <memory>
#include <vector>
#include <string>
#include <sstream>
#include <stdexcept>

class InputHandler
{
    private:
        vector<unique_ptr<Card>> cards;

    public:
        // Read and validate numerical input.
        int getValidInput(int min, int max)
        {
            string line;
            int input;
            char extra;

            while (true)
            {
                if (!getline(cin, line))
                {
                    throw runtime_error("Input stream closed.");
                }

                istringstream stream(line);

                if (stream >> input && !(stream >> extra) &&
                    input >= min && input <= max)
                {
                    return input;
                }

                cout << "Invalid input. Enter a number between "
                     << min << " and " << max << ": ";
            }
        }

        // Select a species from the card database.
        Species selectSpecies(const CardFactory& factory, bool treesOnly)
        {
            vector<Species> availableSpecies;

            for (Species species : factory.getAllSpecies())
            {
                bool isTree = factory.getCardCategory(species) == CardCategory::TREE;

                if (isTree == treesOnly)
                {
                    availableSpecies.push_back(species);
                }
            }

            cout << "\nSelect a species:\n";

            for (int i = 0; i < static_cast<int>(availableSpecies.size()); ++i)
            {
                cout << i + 1 << ". "
                     << factory.getCardName(availableSpecies[i]) << endl;
            }

            cout << "Selection: ";

            int selection = getValidInput(1, static_cast<int>(availableSpecies.size()));

            return availableSpecies[selection - 1];
        }

        // Select an attachment position.
        string selectPosition()
        {
            cout << "\nSelect a position:\n";
            cout << "1. Top\n";
            cout << "2. Bottom\n";
            cout << "3. Left\n";
            cout << "4. Right\n";
            cout << "Selection: ";

            switch (getValidInput(1, 4))
            {
                case 1: return "top";
                case 2: return "bottom";
                case 3: return "left";
                case 4: return "right";
            }

            return "";
        }

        // Enter the number and names of players.
        void inputPlayers(Game& game)
        {
            cout << "Number of players (1-5): ";

            int playerCount = getValidInput(1, 5);

            for (int i = 0; i < playerCount; ++i)
            {
                string name;

                cout << "Player " << i + 1 << " name: ";

                if (!getline(cin, name))
                {
                    throw runtime_error("Input stream closed.");
                }

                if (name.find_first_not_of(" \t\r\n") == string::npos)
                {
                    name = "Player " + to_string(i + 1);
                }

                game.addPlayer(name);
            }
        }

        // Add trees to the forest.
        void inputTrees(Forest& forest, const CardFactory& factory)
        {
            cout << "\nNumber of trees: ";

            int treeCount = getValidInput(
                0, numeric_limits<int>::max()
            );

            for (int i = 0; i < treeCount; ++i)
            {
                cout << "\n--- Tree " << i + 1
                    << " of " << treeCount << " ---\n";

                Species species = selectSpecies(factory, true);

                cards.push_back(factory.createCard(species));

                Tree* tree = dynamic_cast<Tree*>(cards.back().get());

                if (tree != nullptr)
                {
                    forest.addTree(tree);

                    cout << "\n" << factory.getCardName(species)
                        << " successfully added.\n";
                }
                else
                {
                    cards.pop_back();
                    cout << "Failed to create tree. Try again.\n";
                    --i;
                }
            }
        }

        // Attach non-tree cards to trees.
        void inputAttachedCards(Forest& forest, const CardFactory& factory)
        {
            vector<Tree*> trees = forest.getTrees();

            if (trees.empty())
            {
                cout << "\nNo trees available for attaching cards.\n";
                return;
            }

            for (int i = 0; i < static_cast<int>(trees.size()); ++i)
            {
                Tree* tree = trees[i];

                string treeName = factory.getCardName(tree->get_species());

                cout << "\n=================================\n";
                cout << "Tree " << i + 1 << ": " << treeName << endl;
                cout << "=================================\n";

                cout << "\nNumber of attached cards on "
                    << treeName << ": ";

                int animalCount = getValidInput(0, numeric_limits<int>::max());

                for (int j = 0; j < animalCount; ++j)
                {
                    cout << "\n--- Attached card " << j + 1
                        << " of " << animalCount << " ---\n";

                    Species species = selectSpecies(factory, false);

                    cards.push_back(factory.createCard(species));

                    Card* card = cards.back().get();

                    if (species == Species::ROE_DEER)
                    {
                        cout << "\nNumber of cards in your forest with the "
                            << "same tree symbol as this Roe Deer "
                            << "(including this Roe Deer): ";

                        int count = getValidInput(1, numeric_limits<int>::max());

                        card->setMatchingSymbolCount(count);
                    }

                    string position = selectPosition();

                    if (forest.attachCard(tree, card, position))
                    {
                        cout << "\n" << factory.getCardName(species)
                            << " successfully attached to "
                            << treeName << " (" << position << ").\n";
                    }
                    else
                    {
                        cards.pop_back();
                        cout << "Failed to attach card. Try again.\n";
                        --j;
                    }
                }
            }
        }

        // Enter the number of cards in the cave.
        void inputCave(Forest& forest)
        {
            cout << "\nNumber of cave cards: ";

            int caveCount = getValidInput(
                0, numeric_limits<int>::max()
            );

            for (int i = 0; i < caveCount; ++i)
            {
                cards.push_back(make_unique<Card>(
                    CardCategory::EMPTY,
                    Species::EMPTY
                ));

                forest.addToCave(cards.back().get());
            }
        }

        // Manage the entire input process for one forest.
        void inputForest(Forest& forest, const CardFactory& factory)
        {
            inputTrees(forest, factory);
            inputAttachedCards(forest, factory);
            inputCave(forest);

            cout << "\nForest successfully entered.\n";
        }

        // Display final scores and winners.
        void displayResults(Game& game, ScoreCalculator& calculator)
        {
            vector<ScoreBreakdown> scores =
                calculator.calculateGameScores(game);

            vector<int> winners = calculator.getWinners(scores);

            cout << "\n=================================\n";
            cout << "          FINAL RESULTS\n";
            cout << "=================================\n";

            for (int i = 0; i < game.getPlayerCount(); ++i)
            {
                cout << "\n" << game.getPlayer(i).name << ":\n";

                cout << "  Trees:   " << scores[i].treeScore << endl;
                cout << "  Animals: " << scores[i].animalScore << endl;
                cout << "  Cave:    " << scores[i].caveScore << endl;
                cout << "  Total:   " << scores[i].totalScore << endl;
            }

            cout << "\n=================================\n";

            if (game.getPlayerCount() == 1)
            {
                cout << "Final score: " << scores[0].totalScore
                    << " points\n";
            }
            else if (winners.empty())
            {
                cout << "No winners.\n";
            }
            else if (winners.size() == 1)
            {
                int winner = winners[0];

                cout << "Winner: " << game.getPlayer(winner).name
                     << " (" << scores[winner].totalScore
                     << " points)\n";
            }
            else
            {
                cout << "Tie between:\n";

                for (int winner : winners)
                {
                    cout << "  " << game.getPlayer(winner).name
                         << " (" << scores[winner].totalScore
                         << " points)\n";
                }
            }

            cout << "=================================\n";
        }
};

// Assumptions:
// - Base game with 1-5 players.
// - Users enter legally completed forests.
// - Card placement restrictions and quantity limits are not enforced.
// - InputHandler and CardFactory must remain alive throughout scoring.
// - This class still requires integration testing.