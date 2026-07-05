import torch
import torch.nn as nn
import os

class FloodLSTM(nn.Module):
    def __init__(self,
                 input_size=4,
                 hidden_size=64,
                 num_layers=2,
                 output_size=1):

        super().__init__()

        self.hidden_size = hidden_size
        self.num_layers = num_layers

        self.lstm = nn.LSTM(
            input_size,
            hidden_size,
            num_layers,
            batch_first=True
        )

        self.fc = nn.Linear(
            hidden_size,
            output_size
        )

    def forward(self, x):

        h0 = torch.zeros(
            self.num_layers,
            x.size(0),
            self.hidden_size
        )

        c0 = torch.zeros(
            self.num_layers,
            x.size(0),
            self.hidden_size
        )

        out, _ = self.lstm(x, (h0, c0))

        out = self.fc(
            out[:, -1, :]
        )

        return out


if __name__ == "__main__":

    print("🚀 Initializing LSTM Model...")

    model = FloodLSTM()

    BASE_DIR = os.path.dirname(
        os.path.dirname(
            os.path.abspath(__file__)
        )
    )

    SAVE_DIR = os.path.join(
        BASE_DIR,
        "saved_models"
    )

    os.makedirs(
        SAVE_DIR,
        exist_ok=True
    )

    SAVE_PATH = os.path.join(
        SAVE_DIR,
        "flood_lstm.pth"
    )

    torch.save(
        model.state_dict(),
        SAVE_PATH
    )

    print(f"✅ Saved at {SAVE_PATH}")