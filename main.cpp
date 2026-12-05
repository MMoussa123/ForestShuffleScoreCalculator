
#include "Game.h"
#include "CardFactory.h"
#include "ScoreCalculator.h"
#include "InputHandler.h"
#include <iostream>
#include <exception>

using namespace std;

int main()
{
    cout << "=================================\n";
    cout << "      FOREST SHUFFLE SCORER\n";
    cout << "=================================\n";

    try
    {
        while (true)
        {
            // Initialize a new game.
            Game game;
            InputHandler input;
            ScoreCalculator calculator;

            // Register all players.
            input.inputPlayers(game);

            // Initialize the card database.
            CardFactory factory(game.getForests());

            // Enter each player's forest.
            for (int i = 0; i < game.getPlayerCount(); ++i)
            {
                cout << "\n=================================\n";
                cout << game.getPlayer(i).name << "'s Forest\n";
                cout << "=================================\n";

                input.inputForest(game.getForest(i), factory);
            }

            // Calculate and display the final results.
            input.displayResults(game, calculator);

            // Ask whether to start another game.
            cout << "\nWould you like to score another game?\n";
            cout << "1. Yes\n";
            cout << "2. No\n";
            cout << "Selection: ";

            if (input.getValidInput(1, 2) == 2)
            {
                break;
            }

            cout << "\n========== NEW GAME ==========\n\n";
        }
    }
    
    catch (const exception& e)
    {
        cerr << "\nError: " << e.what() << endl;
        return 1;
    }

    cout << "\nThank you for using Forest Shuffle Scorer!\n";

    return 0;
}
